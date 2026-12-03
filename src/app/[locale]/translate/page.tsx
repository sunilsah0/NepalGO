import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import LangSwitcher from '@/components/LangSwitcher';
import TranslatorForm from '@/components/TranslatorForm';

export default async function TranslatePage() {
  const t = await getTranslations('Translate');
  const th = await getTranslations('Home');
  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-100 to-amber-50 p-6 text-slate-900 md:p-10">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/explore" className="underline">← {th('explore')}</Link>
        <LangSwitcher />
      </div>
      <h1 className="mb-6 text-center text-3xl font-bold">{t('title')}</h1>
      <TranslatorForm />
    </main>
  );
}