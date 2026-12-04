import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import LangSwitcher from '@/components/LangSwitcher';
import SosPanel from '@/components/SosPanel';

export default async function SosPage() {
  const t = await getTranslations('Sos');
  const th = await getTranslations('Home');
  const tips = ['tip1', 'tip2', 'tip3', 'tip4'] as const;

  return (
    <main className="min-h-screen bg-gradient-to-b from-red-50 to-amber-50 p-6 text-slate-900 md:p-10">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="underline">← {th('explore')}</Link>
        <LangSwitcher />
      </div>
      <h1 className="text-center text-3xl font-bold">{t('title')}</h1>
      <p className="mx-auto mb-6 mt-2 max-w-xl text-center text-slate-600">{t('sub')}</p>

      <SosPanel />

      <section className="mx-auto mt-6 max-w-2xl rounded-2xl bg-white p-5 shadow">
        <h2 className="mb-2 text-xl font-bold">{t('tipsTitle')}</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {tips.map((k) => <li key={k}>{t(k)}</li>)}
        </ul>
        <p className="mt-3 text-xs text-slate-500">nepalpolice.gov.np/tourist-police</p>
      </section>

      <p className="mx-auto mt-6 max-w-2xl text-center text-sm font-semibold text-red-700">{t('honest')}</p>
    </main>
  );
}