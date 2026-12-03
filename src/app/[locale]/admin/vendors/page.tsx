import { db } from '@/lib/db';
import { setVendorStatus } from '@/lib/admin-actions';

export default async function AdminVendors() {
  const vendors = await db.vendor.findMany({ include: { user: true }, orderBy: { status: 'asc' } });

  return (
    <div className="max-w-3xl">
      <h1 className="mb-4 text-2xl font-bold">Approve vendors</h1>
      <div className="flex flex-col gap-3">
        {vendors.map((v) => (
          <div key={v.id} className="flex flex-wrap items-center gap-4 rounded-xl bg-white p-4 shadow">
            <div className="flex-1">
              <div className="font-semibold">{v.businessName}</div>
              <div className="text-sm text-slate-500">{v.user.email} · WhatsApp {v.whatsapp}</div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{v.status}</span>
            {v.status !== 'APPROVED' && (
              <form action={setVendorStatus.bind(null, v.id, 'APPROVED')}>
                <button className="rounded-full bg-emerald-700 px-4 py-1 text-sm text-white">Approve</button>
              </form>
            )}
            {v.status !== 'REJECTED' && (
              <form action={setVendorStatus.bind(null, v.id, 'REJECTED')}>
                <button className="rounded-full bg-red-600 px-4 py-1 text-sm text-white">Reject</button>
              </form>
            )}
          </div>
        ))}
        {vendors.length === 0 && <p className="text-slate-500">No vendors yet.</p>}
      </div>
    </div>
  );
}