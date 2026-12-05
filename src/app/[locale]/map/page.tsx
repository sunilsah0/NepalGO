import { getTranslations } from 'next-intl/server';
import { db } from '@/lib/db';
import { Link } from '@/i18n/navigation';
import LangSwitcher from '@/components/LangSwitcher';
import ListingsMap from '@/components/ListingsMap';

export default async function MapPage() {
  const t = await getTranslations('Map');
  const th = await getTranslations('Home');

  const rows = await db.listing.findMany({
    where: { status: 'APPROVED', vendor: { status: 'APPROVED' }, lat: { not: null }, lon: { not: null } },
    select: { id: true, title: true, priceUsd: true, lat: true, lon: true },
    take: 300,
  });
  const points = rows.flatMap((r) =>
    r.lat !== null && r.lon !== null
      ? [{ id: r.id, title: r.title, priceUsd: r.priceUsd, lat: r.lat, lon: r.lon }]
      : [],
  );

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-100 to-amber-50 p-6 text-slate-900 md:p-10">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/explore" className="underline">← {th('explore')}</Link>
        <LangSwitcher />
      </div>
      <h1 className="text-3xl font-bold">{t('title')}</h1>
      <p className="mb-4 mt-1 text-slate-600">{t('sub')}</p>
      <ListingsMap points={points} openLabel={t('open')} />
      {points.length === 0 && <p className="mt-4 text-slate-600">{t('none')}</p>}
    </main>
  );
}