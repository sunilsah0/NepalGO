import { getTranslations } from 'next-intl/server';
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
  const t = await getTranslations('Portal');
  return (
    <PortalShell
      title={t('creatorTitle')}
      accent="bg-fuchsia-700"
      links={[
        { href: '/creator', label: t('dashboard') },
        { href: '/creator/content', label: t('myContent') },
        { href: '/creator/earnings', label: t('earnings') },
      ]}
    >
      {children}
    </PortalShell>
  );
}