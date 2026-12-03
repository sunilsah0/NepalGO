import { getTranslations } from 'next-intl/server';
import { db } from '@/lib/db';
import { Link } from '@/i18n/navigation';
import LangSwitcher from '@/components/LangSwitcher';
import VideoEmbed from '@/components/VideoEmbed';

export default async function WatchPage() {
  const t = await getTranslations('Watch');
  const th = await getTranslations('Home');

  const posts = await db.creatorPost.findMany({
    where: { status: 'APPROVED' },
    include: { user: true, listing: true },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-100 to-amber-50 p-6 text-slate-900 md:p-10">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/explore" className="underline">← {th('explore')}</Link>
        <LangSwitcher />
      </div>
      <h1 className="mb-1 text-3xl font-bold">{t('title')}</h1>
      <p className="mb-6 text-slate-600">{t('subtitle')}</p>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <div key={p.id} className="rounded-2xl bg-white p-4 shadow">
            <VideoEmbed url={p.videoUrl} title={p.title} />
            <div className="mt-3 font-semibold">{p.title}</div>
            <div className="text-sm text-slate-500">{t('by')} {p.user.name.split(' ')[0]}</div>
            {p.note && <p className="mt-1 text-sm">{p.note}</p>}
            {p.listing && (
              <Link href={`/listings/${p.listing.id}`} className="mt-3 inline-block rounded-full bg-red-600 px-4 py-1 text-sm font-semibold text-white">
                {t('book')}: {p.listing.title}
              </Link>
            )}
          </div>
        ))}
      </div>
      {posts.length === 0 && <p className="text-slate-600">{t('none')}</p>}
    </main>
  );
}