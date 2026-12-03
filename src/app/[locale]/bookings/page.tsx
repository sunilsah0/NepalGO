import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';
import { Link } from '@/i18n/navigation';

export default async function MyBookings({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const user = await requireRole(locale, ['USER', 'VENDOR', 'CREATOR', 'ADMIN']);
  const bookings = await db.booking.findMany({
    where: { userId: user.id },
    include: { listing: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-100 to-amber-50 p-6 text-slate-900 md:p-10">
      <Link href="/explore" className="underline">← Explore</Link>
      <h1 className="my-4 text-3xl font-bold">My bookings</h1>
      <div className="flex max-w-2xl flex-col gap-3">
        {bookings.map((b) => (
          <div key={b.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 shadow">
            <div className="flex-1">
              <div className="font-semibold">{b.listing.title}</div>
              <div className="text-sm text-slate-500">
                {b.date.toISOString().slice(0, 10)} · {b.guests} guest(s) · {b.payMode === 'PAY_NOW' ? 'Pay now' : 'Pay later'}
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{b.status}</span>
          </div>
        ))}
        {bookings.length === 0 && <p className="text-slate-600">No bookings yet.</p>}
      </div>
    </main>
  );
}