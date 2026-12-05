import { getTranslations } from 'next-intl/server';
import { db } from '@/lib/db';
import { Link } from '@/i18n/navigation';
import LangSwitcher from '@/components/LangSwitcher';
import Stars from '@/components/Stars';

const CATS = ['STAY', 'TREK', 'TOUR', 'TRANSPORT', 'FLIGHT', 'GUIDE'] as const;
const REGS = ['HIMALAYAN', 'HILLY', 'TERAI'] as const;

export default async function Explore({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; region?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const t = await getTranslations('Explore');
  const tc = await getTranslations('Cat');
  const tr = await getTranslations('Reg');
  const tn = await getTranslations('Nav');
  const tsos = await getTranslations('Sos');
  const tmap = await getTranslations('Map');

  const region = REGS.find((r) => r === sp.region);
  const category = CATS.find((c) => c === sp.category);
  const q = sp.q?.trim();

  const listings = await db.listing.findMany({
    where: {
      status: 'APPROVED',
      vendor: { status: 'APPROVED' },
      ...(region && { region }),
      ...(category && { category }),
      ...(q && {
        OR: [
          { title: { contains: q, mode: 'insensitive' as const } },
          { description: { contains: q, mode: 'insensitive' as const } },
        ],
      }),
    },
    include: { vendor: true },
    orderBy: { createdAt: 'desc' },
  });

  const stats = await db.review.groupBy({
    by: ['listingId'],
    where: { listingId: { in: listings.map((l) => l.id) } },
    _avg: { rating: true },
    _count: { _all: true },
  });
  const byId = new Map(stats.map((s) => [s.listingId, s]));

  const field = 'rounded-full border border-slate-300 bg-white px-4 py-2';

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-100 to-amber-50 p-6 text-slate-900 md:p-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="text-xl font-bold">Nepal<span className="text-red-600">Go</span></Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm">
          <Link href="/watch" className="underline">{tn('watch')}</Link>
          <Link href="/planner" className="underline">{tn('planner')}</Link>
          <Link href="/translate" className="underline">{tn('translator')}</Link>
          <Link href="/bookings" className="underline">{tn('myBookings')}</Link>
          <Link href="/sos" className="font-bold text-red-600 underline">{tsos('menu')}</Link>
          <Link href="/map" className="font-bold text-red-600 underline">{tmap('menu')}</Link>
          <LangSwitcher />
        </nav>
      </div>
      <h1 className="mb-4 text-3xl font-bold">{t('title')}</h1>

      <form className="mb-8 flex flex-wrap gap-3">
        <input name="q" defaultValue={q} placeholder={t('search')} className={`${field} min-w-60 flex-1`} />
        <select name="region" defaultValue={region ?? ''} className={field}>
          <option value="">{t('allRegions')}</option>
          {REGS.map((r) => <option key={r} value={r}>{tr(r)}</option>)}
        </select>
        <select name="category" defaultValue={category ?? ''} className={field}>
          <option value="">{t('allCategories')}</option>
          {CATS.map((c) => <option key={c} value={c}>{tc(c)}</option>)}
        </select>
        <button className="rounded-full bg-red-600 px-6 py-2 font-semibold text-white">{t('go')}</button>
      </form>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((l) => (
          <Link key={l.id} href={`/listings/${l.id}`} className="overflow-hidden rounded-2xl bg-white shadow transition hover:-translate-y-1 hover:shadow-lg">
            {l.imageUrl ? (
              <img src={l.imageUrl} alt={l.title} className="h-44 w-full object-cover" />
            ) : (
              <div className="h-44 bg-gradient-to-br from-sky-200 to-emerald-200" />
            )}
            <div className="p-4">
              <div className="text-xs text-slate-500">{tc(l.category)} · {tr(l.region)}</div>
              <div className="mt-1 font-semibold">{l.title}</div>
              <div className="text-sm text-slate-500">{l.vendor.businessName}</div>
              {byId.get(l.id) && (
                <div className="text-sm">
                  <Stars value={byId.get(l.id)!._avg.rating ?? 0} />{' '}
                  <span className="text-slate-500">({byId.get(l.id)!._count._all})</span>
                </div>
              )}
              <div className="mt-2 text-lg font-bold">${l.priceUsd}</div>
            </div>
          </Link>
        ))}
      </div>
      {listings.length === 0 && <p className="mt-6 text-slate-600">{t('none')}</p>}
    </main>
  );
}