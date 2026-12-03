import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { db } from '@/lib/db';
import { Link } from '@/i18n/navigation';
import BookingForm from '@/components/BookingForm';
import LangSwitcher from '@/components/LangSwitcher';

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTranslations('Listing');
  const tc = await getTranslations('Cat');
  const tr = await getTranslations('Reg');

  const l = await db.listing.findUnique({ where: { id }, include: { vendor: true } });
  if (!l || l.status !== 'APPROVED' || l.vendor.status !== 'APPROVED') notFound();

  const session = await auth();
  const phone = l.vendor.whatsapp.replace(/\D/g, '');
  const wa = `https://wa.me/${phone}?text=${encodeURIComponent(`Hi, I am interested in: ${l.title}`)}`;

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-100 to-amber-50 p-6 text-slate-900 md:p-10">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/explore" className="underline">← {t('back')}</Link>
        <LangSwitcher />
      </div>

      <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          {l.imageUrl ? (
            <img src={l.imageUrl} alt={l.title} className="h-72 w-full rounded-2xl object-cover" />
          ) : (
            <div className="h-72 rounded-2xl bg-gradient-to-br from-sky-200 to-emerald-200" />
          )}
          <div className="mt-4 text-sm text-slate-500">{tc(l.category)} · {tr(l.region)}</div>
          <h1 className="mt-1 text-3xl font-bold">{l.title}</h1>
          <div className="text-slate-600">{t('by')} {l.vendor.businessName}</div>
          <div className="mt-3 text-3xl font-bold">${l.priceUsd}</div>
          <p className="mt-4 whitespace-pre-line">{l.description}</p>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block rounded-full bg-green-600 px-6 py-3 font-semibold text-white"
          >
            {t('whatsapp')}
          </a>
        </div>

        <div>
          {session?.user ? (
            <BookingForm listingId={l.id} />
          ) : (
            <Link href="/login" className="block rounded-2xl bg-white p-6 text-center font-semibold shadow">
              {t('loginFirst')}
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}