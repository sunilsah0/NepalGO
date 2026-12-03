'use client';

import { useActionState } from 'react';
import { login, signup } from '@/lib/actions';

export default function AuthForm({ mode, locale }: { mode: 'login' | 'signup'; locale: string }) {
  const [error, action, pending] = useActionState(mode === 'login' ? login : signup, null);
  const input = 'w-full rounded border border-slate-300 px-3 py-2 text-slate-900';

  return (
    <form action={action} className="mx-auto mt-16 flex max-w-sm flex-col gap-3 rounded-2xl bg-white p-6 shadow">
      <h1 className="text-2xl font-bold text-slate-900">{mode === 'login' ? 'Log in' : 'Create account'}</h1>
      <input type="hidden" name="locale" value={locale} />
      {mode === 'signup' && (
        <>
          <input name="name" placeholder="Full name" className={input} required />
          <select name="role" className={input} defaultValue="USER">
            <option value="USER">I am a traveler</option>
            <option value="VENDOR">I am a vendor (hotel, tours, transport)</option>
            <option value="CREATOR">I am a content creator</option>
          </select>
        </>
      )}
      <input name="email" type="email" placeholder="Email" className={input} required />
      <input name="password" type="password" placeholder="Password (min 8 characters)" className={input} required />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={pending} className="rounded-full bg-red-600 px-5 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Sign up'}
      </button>
    </form>
  );
}