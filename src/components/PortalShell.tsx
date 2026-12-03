import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { signOut } from '@/auth';
import LangSwitcher from './LangSwitcher';

type Props = {
  title: string;
  accent: string;
  links: { href: string; label: string }[];
  children: React.ReactNode;
};

export default function PortalShell({ title, accent, links, children }: Props) {
  const t = useTranslations('Portal');
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <aside className={`w-60 p-5 text-white ${accent}`}>
        <h2 className="mb-6 text-xl font-bold">{title}</h2>
        <nav className="flex flex-col gap-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded px-3 py-2 hover:bg-white/20">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="mt-8"><LangSwitcher /></div>
        <form
          action={async () => {
            'use server';
            await signOut({ redirectTo: '/' });
          }}
        >
          <button className="mt-4 rounded border border-white/60 px-3 py-1 text-sm hover:bg-white/20">
            {t('logout')}
          </button>
        </form>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}