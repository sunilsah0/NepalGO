import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import LangSwitcher from '@/components/LangSwitcher';

export default function Home() {
  const t = useTranslations('Home');
  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-200 to-amber-100 p-10 text-slate-900">
      <div className="mb-10 flex justify-end"><LangSwitcher /></div>
      <h1 className="text-5xl font-bold">{t('title')}</h1>
      <p className="mt-4 text-xl">{t('subtitle')}</p>
      <div className="mt-8">
        <Link className="rounded-full bg-red-600 px-6 py-3 font-semibold text-white" href="/explore">
          {t('explore')}
        </Link>
        <Link className="ml-3 rounded-full bg-sky-700 px-6 py-3 font-semibold text-white" href="/planner">
          AI trip planner
        </Link>
        <Link className="ml-3 rounded-full bg-emerald-700 px-6 py-3 font-semibold text-white" href="/translate">
          Translator
        </Link>
        <Link className="ml-3 rounded-full bg-fuchsia-700 px-6 py-3 font-semibold text-white" href="/watch">
          Watch
        </Link>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="rounded-full bg-emerald-700 px-5 py-2 text-white" href="/vendor">{t('vendor')}</Link>
        <Link className="rounded-full bg-fuchsia-700 px-5 py-2 text-white" href="/creator">{t('creator')}</Link>
        <Link className="rounded-full bg-slate-900 px-5 py-2 text-white" href="/admin">{t('admin')}</Link>
      </div>
      <div className="mt-6 flex gap-4 underline">
        <Link href="/login">{t('login')}</Link>
        <Link href="/signup">{t('signup')}</Link>
      </div>
    </main>
  );
}