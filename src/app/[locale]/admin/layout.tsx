import { getTranslations } from 'next-intl/server';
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
  const t = await getTranslations('Portal');
  return (
    <PortalShell
      title={t('adminTitle')}
      accent="bg-slate-900"
      links={[
        { href: '/admin', label: t('overview') },
        { href: '/admin/vendors', label: t('approveVendors') },
        { href: '/admin/listings', label: t('approveListings') },
        { href: '/admin/content', label: t('approveContent') },
        { href: '/admin/bookings', label: t('allBookings') },
      ]}
    >
      {children}
    </PortalShell>
  );
}