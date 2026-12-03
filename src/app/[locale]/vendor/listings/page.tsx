import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';
import { Link } from '@/i18n/navigation';
import ListingForm from '@/components/ListingForm';

export default async function VendorListings({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const user = await requireRole(locale, ['VENDOR']);
  const vendor = await db.vendor.findUnique({
    where: { userId: user.id },
    include: { listings: { orderBy: { createdAt: 'desc' } } },
  });

  if (!vendor) {
    return (
      <p>
        Please create your business profile on the <Link className="underline" href="/vendor">dashboard</Link> first.
      </p>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold">My listings</h1>
      {vendor.status !== 'APPROVED' ? (
        <p className="rounded bg-amber-100 px-4 py-2 text-sm text-amber-900">
          You can add listings after the admin approves your business.
        </p>
      ) : (
        <ListingForm />
      )}

      <div className="mt-8 flex flex-col gap-3">
        {vendor.listings.map((l) => (
          <div key={l.id} className="flex items-center gap-4 rounded-xl bg-white p-3 shadow">
            {l.imageUrl ? (
              <img src={l.imageUrl} alt="" className="h-16 w-24 rounded object-cover" />
            ) : (
              <div className="h-16 w-24 rounded bg-slate-200" />
            )}
            <div className="flex-1">
              <div className="font-semibold">{l.title}</div>
              <div className="text-sm text-slate-500">{l.category} · {l.region} · ${l.priceUsd}</div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{l.status}</span>
          </div>
        ))}
        {vendor.listings.length === 0 && <p className="text-slate-500">No listings yet.</p>}
      </div>
    </div>
  );
}