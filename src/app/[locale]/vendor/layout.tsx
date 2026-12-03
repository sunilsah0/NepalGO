import PortalShell from '@/components/PortalShell';
import { requireRole } from '@/lib/guard';

export default async function VendorLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireRole(locale, ['VENDOR']);
  return (
    <PortalShell
      title="Vendor Portal"
      accent="bg-emerald-700"
      links={[
        { href: '/vendor', label: 'Dashboard' },
        { href: '/vendor/listings', label: 'My listings' },
        { href: '/vendor/bookings', label: 'Bookings' },
      ]}
    >
      {children}
    </PortalShell>
  );
}