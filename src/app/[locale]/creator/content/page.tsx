import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';
import CreatorPostForm from '@/components/CreatorPostForm';

export default async function CreatorContent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const user = await requireRole(locale, ['CREATOR']);

  const [listings, posts] = await Promise.all([
    db.listing.findMany({
      where: { status: 'APPROVED', vendor: { status: 'APPROVED' } },
      select: { id: true, title: true },
      orderBy: { title: 'asc' },
      take: 200,
    }),
    db.creatorPost.findMany({
      where: { userId: user.id },
      include: { listing: true },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return (
    <div className="max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold">My content</h1>
      <CreatorPostForm listings={listings} />
      <div className="mt-8 flex flex-col gap-3">
        {posts.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 shadow">
            <div className="flex-1">
              <div className="font-semibold">{p.title}</div>
              <div className="break-all text-sm text-slate-500">{p.videoUrl}</div>
              {p.listing && <div className="text-sm text-slate-500">Linked: {p.listing.title}</div>}
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{p.status}</span>
          </div>
        ))}
        {posts.length === 0 && <p className="text-slate-500">No videos yet.</p>}
      </div>
    </div>
  );
}