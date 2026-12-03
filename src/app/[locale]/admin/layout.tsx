import PortalShell from '@/components/PortalShell';
import { requireRole } from '@/lib/guard';

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireRole(locale, ['ADMIN']);
  return (
    <PortalShell
      title="Admin Control"
      accent="bg-slate-900"
      links={[
        { href: '/admin', label: 'Overview' },
        { href: '/admin/vendors', label: 'Approve vendors' },
        { href: '/admin/listings', label: 'Approve listings' },
        { href: '/admin/content', label: 'Approve content' },
        { href: '/admin/bookings', label: 'All bookings' },
      ]}
    >
      {children}
    </PortalShell>
  );
}