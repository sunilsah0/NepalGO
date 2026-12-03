'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { saveReview } from '@/lib/review-actions';

type Props = { listingId: string; rating?: number; comment?: string };

export default function ReviewForm({ listingId, rating = 5, comment = '' }: Props) {
  const t = useTranslations('Reviews');
  const [state, action, pending] = useActionState(saveReview, null);
  const input = 'w-full rounded border border-slate-300 px-3 py-2';

  return (
    <form action={action} className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow">
      <h3 className="font-bold">{t('rateTitle')}</h3>
      <input type="hidden" name="listingId" value={listingId} />
      <select name="rating" defaultValue={rating} className={input}>
        <option value={5}>★★★★★ {t('r5')}</option>
        <option value={4}>★★★★ {t('r4')}</option>
        <option value={3}>★★★ {t('r3')}</option>
        <option value={2}>★★ {t('r2')}</option>
        <option value={1}>★ {t('r1')}</option>
      </select>
      <textarea name="comment" defaultValue={comment} rows={3} placeholder={t('placeholder')} className={input} required />
      {state && <p className={state.ok ? 'text-sm text-emerald-700' : 'text-sm text-red-600'}>{state.msg}</p>}
      <button disabled={pending} className="rounded-full bg-red-600 px-5 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? '...' : t('save')}
      </button>
    </form>
  );
}