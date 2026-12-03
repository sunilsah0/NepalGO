'use client';

import { useActionState } from 'react';
import { saveVendorProfile } from '@/lib/vendor-actions';

type Props = {
  vendor: { businessName: string; whatsapp: string; description: string | null } | null;
};

export default function VendorProfileForm({ vendor }: Props) {
  const [state, action, pending] = useActionState(saveVendorProfile, null);
  const input = 'w-full rounded border border-slate-300 px-3 py-2';

  return (
    <form action={action} className="flex flex-col gap-3 rounded-2xl bg-white p-6 shadow">
      <h2 className="text-lg font-bold">Business profile</h2>
      <input name="businessName" placeholder="Business name" defaultValue={vendor?.businessName} className={input} required />
      <input name="whatsapp" placeholder="WhatsApp number, e.g. +9779800000000" defaultValue={vendor?.whatsapp} className={input} required />
      <textarea name="description" placeholder="About your business" defaultValue={vendor?.description ?? ''} rows={4} className={input} />
      {state && <p className={state.ok ? 'text-sm text-emerald-700' : 'text-sm text-red-600'}>{state.msg}</p>}
      <button disabled={pending} className="rounded-full bg-emerald-700 px-5 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? 'Saving...' : 'Save profile'}
      </button>
    </form>
  );
}