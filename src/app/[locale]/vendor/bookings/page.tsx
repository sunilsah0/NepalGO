import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';
import { setBookingStatus } from '@/lib/booking-actions';

export default async function VendorBookings({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const user = await requireRole(locale, ['VENDOR']);
  const bookings = await db.booking.findMany({
    where: { listing: { vendor: { userId: user.id } } },
    include: { listing: true, user: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="max-w-3xl">
      <h1 className="mb-4 text-2xl font-bold">Bookings</h1>
      <div className="flex flex-col gap-3">
        {bookings.map((b) => (
          <div key={b.id} className="flex flex-wrap items-center gap-4 rounded-xl bg-white p-4 shadow">
            <div className="flex-1">
              <div className="font-semibold">{b.listing.title}</div>
              <div className="text-sm text-slate-500">
                {b.user.name} ({b.user.email}) · {b.date.toISOString().slice(0, 10)} · {b.guests} guest(s) ·{' '}
                {b.payMode === 'PAY_NOW' ? 'Pay now' : 'Pay later'}
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{b.status}</span>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold">{b.paymentStatus}</span>
            {b.status !== 'CONFIRMED' && (
              <form action={setBookingStatus.bind(null, b.id, 'CONFIRMED')}>
                <button className="rounded-full bg-emerald-700 px-4 py-1 text-sm text-white">Confirm</button>
              </form>
            )}
            {b.status !== 'CANCELLED' && (
              <form action={setBookingStatus.bind(null, b.id, 'CANCELLED')}>
                <button className="rounded-full bg-red-600 px-4 py-1 text-sm text-white">Cancel</button>
              </form>
            )}
          </div>
        ))}
        {bookings.length === 0 && <p className="text-slate-500">No booking requests yet.</p>}
      </div>
    </div>
  );
}