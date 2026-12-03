'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { createBooking } from '@/lib/booking-actions';

export default function BookingForm({ listingId }: { listingId: string }) {
  const t = useTranslations('Listing');
  const tb = useTranslations('Bookings');
  const [state, action, pending] = useActionState(createBooking, null);
  const input = 'w-full rounded border border-slate-300 px-3 py-2';
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={action} className="flex flex-col gap-3 rounded-2xl bg-white p-6 shadow">
      <h2 className="text-lg font-bold">{t('bookTitle')}</h2>
      <input type="hidden" name="listingId" value={listingId} />
      <label className="text-sm">{t('date')}
        <input name="date" type="date" min={today} className={input} required />
      </label>
      <label className="text-sm">{t('guests')}
        <input name="guests" type="number" min={1} max={50} defaultValue={1} className={input} required />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="radio" name="payMode" value="PAY_LATER" defaultChecked /> {t('payLater')}
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="radio" name="payMode" value="PAY_NOW" /> {t('payNow')}
      </label>
      {state && <p className={state.ok ? 'text-sm text-emerald-700' : 'text-sm text-red-600'}>{state.msg}</p>}
      {state?.ok && <Link href="/bookings" className="text-sm underline">{tb('title')}</Link>}
      <button disabled={pending} className="rounded-full bg-red-600 px-5 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? '...' : t('send')}
      </button>
    </form>
  );
}