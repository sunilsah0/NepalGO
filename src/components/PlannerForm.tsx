'use client';

import { useActionState } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { planTrip } from '@/lib/ai-actions';

function Plan({ text, items }: { text: string; items: Record<string, string> }) {
  const parts = text.split(/(\[\[\w+\]\])/g);
  return (
    <div className="whitespace-pre-line leading-relaxed">
      {parts.map((p, i) => {
        const m = p.match(/^\[\[(\w+)\]\]$/);
        if (!m) return <span key={i}>{p}</span>;
        return (
          <Link
            key={i}
            href={`/listings/${m[1]}`}
            className="rounded bg-red-50 px-1 font-semibold text-red-700 underline"
          >
            {items[m[1]] ?? 'View'}
          </Link>
        );
      })}
    </div>
  );
}

export default function PlannerForm() {
  const locale = useLocale();
  const [state, action, pending] = useActionState(planTrip, null);
  const input = 'w-full rounded border border-slate-300 px-3 py-2';

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.5fr]">
      <form action={action} className="flex h-fit flex-col gap-3 rounded-2xl bg-white p-6 shadow">
        <input type="hidden" name="locale" value={locale} />
        <label className="text-sm">How many days?
          <input name="days" type="number" min={1} max={30} defaultValue={7} className={input} required />
        </label>
        <label className="text-sm">Total budget (USD)
          <input name="budget" type="number" min={0} defaultValue={600} className={input} required />
        </label>
        <label className="text-sm">What do you like?
          <textarea name="interests" rows={3} defaultValue="culture, food and easy hikes" className={input} required />
        </label>
        <button disabled={pending} className="rounded-full bg-red-600 px-5 py-2 font-semibold text-white disabled:opacity-60">
          {pending ? 'Planning...' : 'Plan my trip'}
        </button>
      </form>

      <div className="rounded-2xl bg-white p-6 shadow">
        {!state && !pending && <p className="text-slate-500">Your plan will appear here.</p>}
        {pending && <p className="text-slate-500">The AI is writing your plan. This takes a few seconds...</p>}
        {state && !pending && (state.ok ? <Plan text={state.text} items={state.items ?? {}} /> : <p className="text-red-600">{state.text}</p>)}
        {state?.ok && !pending && (
          <p className="mt-4 text-xs text-slate-500">
            AI suggestions can be wrong. Always confirm prices, permits and weather with the vendor and your guide.
          </p>
        )}
      </div>
    </div>
  );
}