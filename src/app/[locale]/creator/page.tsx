import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';
import { Link } from '@/i18n/navigation';

export default async function CreatorHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const user = await requireRole(locale, ['CREATOR']);

  const [approved, pending] = await Promise.all([
    db.creatorPost.count({ where: { userId: user.id, status: 'APPROVED' } }),
    db.creatorPost.count({ where: { userId: user.id, status: 'PENDING' } }),
  ]);

  return (
    <div className="max-w-xl">
      <h1 className="mb-4 text-2xl font-bold">Creator dashboard</h1>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-white p-5 shadow">
          <div className="text-3xl font-bold">{approved}</div>
          <div className="text-sm text-slate-500">Public videos</div>
        </div>
        <div className="rounded-xl bg-white p-5 shadow">
          <div className="text-3xl font-bold">{pending}</div>
          <div className="text-sm text-slate-500">Waiting for approval</div>
        </div>
      </div>
      <Link href="/creator/content" className="mt-6 inline-block rounded-full bg-fuchsia-700 px-5 py-2 font-semibold text-white">
        Share a video
      </Link>
    </div>
  );
}