import PortalShell from '@/components/PortalShell';
import { requireRole } from '@/lib/guard';

export default async function CreatorLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireRole(locale, ['CREATOR']);
  return (
    <PortalShell
      title="Creator Studio"
      accent="bg-fuchsia-700"
      links={[
        { href: '/creator', label: 'Dashboard' },
        { href: '/creator/content', label: 'My content' },
        { href: '/creator/earnings', label: 'Earnings' },
      ]}
    >
      {children}
    </PortalShell>
  );
}