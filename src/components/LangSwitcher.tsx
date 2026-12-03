'use client';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

const names: Record<string, string> = {
  en: 'English', ne: 'नेपाली', hi: 'हिन्दी', sv: 'Svenska', zh: '中文',
};

export default function LangSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  return (
    <select
      value={locale}
      onChange={(e) => router.replace(pathname, { locale: e.target.value })}
      className="rounded border bg-white px-2 py-1 text-black"
    >
      {routing.locales.map((l) => (
        <option key={l} value={l}>{names[l]}</option>
      ))}
    </select>
  );
}