import { db } from '@/lib/db';
import { setListingStatus } from '@/lib/admin-actions';

export default async function AdminListings() {
  const listings = await db.listing.findMany({
    include: { vendor: true },
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
  });

  return (
    <div className="max-w-3xl">
      <h1 className="mb-4 text-2xl font-bold">Approve listings</h1>
      <div className="flex flex-col gap-3">
        {listings.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center gap-4 rounded-xl bg-white p-4 shadow">
            {l.imageUrl ? (
              <img src={l.imageUrl} alt="" className="h-16 w-24 rounded object-cover" />
            ) : (
              <div className="h-16 w-24 rounded bg-slate-200" />
            )}
            <div className="flex-1">
              <div className="font-semibold">{l.title}</div>
              <div className="text-sm text-slate-500">{l.vendor.businessName} · {l.category} · {l.region} · ${l.priceUsd}</div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{l.status}</span>
            {l.status !== 'APPROVED' && (
              <form action={setListingStatus.bind(null, l.id, 'APPROVED')}>
                <button className="rounded-full bg-emerald-700 px-4 py-1 text-sm text-white">Approve</button>
              </form>
            )}
            {l.status !== 'REJECTED' && (
              <form action={setListingStatus.bind(null, l.id, 'REJECTED')}>
                <button className="rounded-full bg-red-600 px-4 py-1 text-sm text-white">Reject</button>
              </form>
            )}
          </div>
        ))}
        {listings.length === 0 && <p className="text-slate-500">No listings yet.</p>}
      </div>
    </div>
  );
}