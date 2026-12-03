'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { login, signup } from '@/lib/actions';

export default function AuthForm({ mode, locale }: { mode: 'login' | 'signup'; locale: string }) {
  const t = useTranslations('Auth');
  const [error, action, pending] = useActionState(mode === 'login' ? login : signup, null);
  const input = 'w-full rounded border border-slate-300 px-3 py-2 text-slate-900';

  return (
    <form action={action} className="mx-auto mt-16 flex max-w-sm flex-col gap-3 rounded-2xl bg-white p-6 shadow">
      <h1 className="text-2xl font-bold text-slate-900">{mode === 'login' ? t('loginTitle') : t('signupTitle')}</h1>
      <input type="hidden" name="locale" value={locale} />
      {mode === 'signup' && (
        <>
          <input name="name" placeholder={t('name')} className={input} required />
          <select name="role" className={input} defaultValue="USER">
            <option value="USER">{t('iAmTraveler')}</option>
            <option value="VENDOR">{t('iAmVendor')}</option>
            <option value="CREATOR">{t('iAmCreator')}</option>
          </select>
        </>
      )}
      <input name="email" type="email" placeholder={t('email')} className={input} required />
      <input name="password" type="password" placeholder={t('password')} className={input} required />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={pending} className="rounded-full bg-red-600 px-5 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? t('wait') : mode === 'login' ? t('loginBtn') : t('signupBtn')}
      </button>
    </form>
  );
}