import { getTranslations } from 'next-intl/server';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';
import { confirmPayment } from '@/lib/payments';
import { payBooking } from '@/lib/payment-actions';
import { Link } from '@/i18n/navigation';

export default async function MyBookings({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { locale } = await params;
  const { session_id } = await searchParams;
  const user = await requireRole(locale, ['USER', 'VENDOR', 'CREATOR', 'ADMIN']);
  const t = await getTranslations('Bookings');
  const ts = await getTranslations('Status');
  const th = await getTranslations('Home');

  if (session_id) await confirmPayment(session_id, user.id);

  const bookings = await db.booking.findMany({
    where: { userId: user.id },
    include: { listing: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-100 to-amber-50 p-6 text-slate-900 md:p-10">
      <Link href="/explore" className="underline">← {th('explore')}</Link>
      <h1 className="my-4 text-3xl font-bold">{t('title')}</h1>
      <p className="mb-4 max-w-2xl rounded bg-amber-100 px-4 py-2 text-sm text-amber-900">{t('fakeNote')}</p>
      <div className="flex max-w-2xl flex-col gap-3">
        {bookings.map((b) => (
          <div key={b.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 shadow">
            <div className="flex-1">
              <div className="font-semibold">{b.listing.title}</div>
              <div className="text-sm text-slate-500">
                {b.date.toISOString().slice(0, 10)} · {b.guests} {t('guests')} · {t('total')} ${b.listing.priceUsd * b.guests}
              </div>
              <Link href={`/listings/${b.listingId}#reviews`} className="text-sm underline">{t('rate')}</Link>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{ts(b.status)}</span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                b.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
              }`}
            >
              {ts(b.paymentStatus)}
            </span>
            {b.paymentStatus === 'UNPAID' && b.status !== 'CANCELLED' && (
              <form action={payBooking.bind(null, b.id, locale)}>
                <button className="rounded-full bg-red-600 px-4 py-1 text-sm font-semibold text-white">{t('pay')}</button>
              </form>
            )}
          </div>
        ))}
        {bookings.length === 0 && <p className="text-slate-600">{t('none')}</p>}
      </div>
    </main>
  );
}