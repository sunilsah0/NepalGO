import { db } from '@/lib/db';

export default async function AdminBookings() {
  const bookings = await db.booking.findMany({
    include: { listing: { include: { vendor: true } }, user: true },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return (
    <div className="max-w-4xl">
      <h1 className="mb-4 text-2xl font-bold">All bookings</h1>
      <div className="flex flex-col gap-3">
        {bookings.map((b) => (
          <div key={b.id} className="flex flex-wrap items-center gap-4 rounded-xl bg-white p-4 shadow">
            <div className="flex-1">
              <div className="font-semibold">{b.listing.title}</div>
              <div className="text-sm text-slate-500">
                {b.listing.vendor.businessName} · {b.user.email} · {b.date.toISOString().slice(0, 10)} · {b.guests} guest(s)
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{b.status}</span>
          </div>
        ))}
        {bookings.length === 0 && <p className="text-slate-500">No bookings yet.</p>}
      </div>
    </div>
  );
}