import { db } from '@/lib/db';
import { setPostStatus } from '@/lib/admin-actions';
import VideoEmbed from '@/components/VideoEmbed';

export default async function AdminContent() {
  const posts = await db.creatorPost.findMany({
    include: { user: true, listing: true },
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    take: 100,
  });

  return (
    <div className="max-w-3xl">
      <h1 className="mb-4 text-2xl font-bold">Approve content</h1>
      <div className="flex flex-col gap-4">
        {posts.map((p) => (
          <div key={p.id} className="rounded-xl bg-white p-4 shadow">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <div className="flex-1">
                <div className="font-semibold">{p.title}</div>
                <div className="text-sm text-slate-500">
                  {p.user.name} ({p.user.email}){p.listing ? ` · linked to ${p.listing.title}` : ''}
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{p.status}</span>
              {p.status !== 'APPROVED' && (
                <form action={setPostStatus.bind(null, p.id, 'APPROVED')}>
                  <button className="rounded-full bg-emerald-700 px-4 py-1 text-sm text-white">Approve</button>
                </form>
              )}
              {p.status !== 'REJECTED' && (
                <form action={setPostStatus.bind(null, p.id, 'REJECTED')}>
                  <button className="rounded-full bg-red-600 px-4 py-1 text-sm text-white">Reject</button>
                </form>
              )}
            </div>
            <div className="max-w-md"><VideoEmbed url={p.videoUrl} title={p.title} /></div>
            {p.note && <p className="mt-2 text-sm">{p.note}</p>}
          </div>
        ))}
        {posts.length === 0 && <p className="text-slate-500">No content yet.</p>}
      </div>
    </div>
  );
}