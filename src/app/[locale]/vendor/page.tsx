import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';
import VendorProfileForm from '@/components/VendorProfileForm';

const banner = {
  PENDING: 'bg-amber-100 text-amber-900',
  APPROVED: 'bg-emerald-100 text-emerald-900',
  REJECTED: 'bg-red-100 text-red-900',
} as const;

export default async function VendorHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const user = await requireRole(locale, ['VENDOR']);
  const vendor = await db.vendor.findUnique({ where: { userId: user.id } });

  return (
    <div className="max-w-xl">
      <h1 className="mb-4 text-2xl font-bold">Vendor dashboard</h1>
      {vendor ? (
        <p className={`mb-4 rounded px-4 py-2 text-sm ${banner[vendor.status]}`}>
          Business status: <b>{vendor.status}</b>
          {vendor.status === 'PENDING' && ' (waiting for admin approval)'}
        </p>
      ) : (
        <p className="mb-4 rounded bg-sky-100 px-4 py-2 text-sm text-sky-900">
          Welcome! Fill in your business profile to get started.
        </p>
      )}
      <VendorProfileForm vendor={vendor} />
    </div>
  );
}