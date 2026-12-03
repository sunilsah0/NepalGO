import { getTranslations } from 'next-intl/server';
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
  const t = await getTranslations('Portal');
  return (
    <PortalShell
      title={t('vendorTitle')}
      accent="bg-emerald-700"
      links={[
        { href: '/vendor', label: t('dashboard') },
        { href: '/vendor/listings', label: t('myListings') },
        { href: '/vendor/bookings', label: t('bookings') },
      ]}
    >
      {children}
    </PortalShell>
  );
}