import { db } from '@/lib/db';
import { Link } from '@/i18n/navigation';

export default async function AdminHome() {
  const [users, vendorsPending, listingsPending, postsPending, bookings, paid] = await Promise.all([
    db.user.count(),
    db.vendor.count({ where: { status: 'PENDING' } }),
    db.listing.count({ where: { status: 'PENDING' } }),
    db.creatorPost.count({ where: { status: 'PENDING' } }),
    db.booking.count(),
    db.booking.findMany({
      where: { paymentStatus: 'PAID' },
      select: { guests: true, listing: { select: { priceUsd: true } } },
    }),
  ]);
  const testRevenue = paid.reduce((sum, b) => sum + b.guests * b.listing.priceUsd, 0);

  const stats = [
    { label: 'Users', value: users },
    { label: 'Bookings', value: bookings },
    { label: 'Paid bookings (test)', value: paid.length },
    { label: 'Test revenue (fake money)', value: `$${testRevenue}` },
  ];

  const todo = [
    { n: vendorsPending, label: 'Vendors waiting for approval', href: '/admin/vendors' },
    { n: listingsPending, label: 'Listings waiting for approval', href: '/admin/listings' },
    { n: postsPending, label: 'Creator videos waiting for approval', href: '/admin/content' },
  ].filter((t) => t.n > 0);

  return (
    <div className="max-w-4xl">
      <h1 className="mb-6 text-2xl font-bold">Admin overview</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl bg-white p-5 shadow">
            <div className="text-3xl font-bold">{s.value}</div>
            <div className="text-sm text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      <h2 className="mb-3 mt-8 text-lg font-bold">Needs your attention</h2>
      <div className="flex flex-col gap-3">
        {todo.map((t) => (
          <Link key={t.href} href={t.href} className="flex items-center justify-between rounded-xl bg-amber-50 p-4 shadow">
            <span>{t.label}</span>
            <span className="rounded-full bg-amber-500 px-3 py-1 text-sm font-bold text-white">{t.n}</span>
          </Link>
        ))}
        {todo.length === 0 && <p className="text-slate-500">Nothing is waiting. 🎉</p>}
      </div>
    </div>
  );
}