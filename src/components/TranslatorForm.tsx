'use client';

import { useActionState, useState } from 'react';
import { translateText } from '@/lib/translate-actions';
import { LANGUAGES } from '@/lib/languages';

const QUICK = [
  'How much is this?',
  'Where is the bus station?',
  'I need help, please call the police.',
  'Is this food vegetarian?',
  'Please take me to this hotel.',
];

export default function TranslatorForm() {
  const [state, action, pending] = useActionState(translateText, null);
  const [text, setText] = useState('');
  const [big, setBig] = useState(false);
  const input = 'w-full rounded border border-slate-300 px-3 py-2';

  function listen() {
    if (!state?.ok || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(state.text);
    u.lang = state.speech ?? 'en-US';
    window.speechSynthesis.speak(u);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <form action={action} className="flex flex-col gap-3 rounded-2xl bg-white p-6 shadow">
        <textarea
          name="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          maxLength={500}
          placeholder="Type or paste what you want to say, in any language"
          className={input}
          required
        />
        <div className="flex flex-wrap gap-2">
          {QUICK.map((q) => (
            <button type="button" key={q} onClick={() => setText(q)} className="rounded-full border border-slate-300 px-3 py-1 text-xs">
              {q}
            </button>
          ))}
        </div>
        <label className="text-sm">Translate into
          <select name="target" defaultValue="Nepali" className={input}>
            {LANGUAGES.map((l) => <option key={l.name}>{l.name}</option>)}
          </select>
        </label>
        <button disabled={pending} className="rounded-full bg-red-600 px-5 py-2 font-semibold text-white disabled:opacity-60">
          {pending ? 'Translating...' : 'Translate'}
        </button>
      </form>

      {state && !pending && (
        <div className="mt-5 rounded-2xl bg-white p-6 shadow">
          {state.ok ? (
            <>
              <p className="text-2xl font-semibold">{state.text}</p>
              {state.pron && <p className="mt-2 text-slate-600">Say it like: {state.pron}</p>}
              <div className="mt-4 flex flex-wrap gap-3">
                <button onClick={listen} className="rounded-full bg-sky-700 px-5 py-2 font-semibold text-white">Listen</button>
                <button onClick={() => setBig(true)} className="rounded-full bg-emerald-700 px-5 py-2 font-semibold text-white">Show to person</button>
                <button onClick={() => navigator.clipboard?.writeText(state.text)} className="rounded-full border border-slate-300 px-5 py-2">Copy</button>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                If you hear nothing, your phone may have no voice for this language. Use Show to person instead.
                AI translation can make mistakes. For safety or medical matters, ask a human to confirm.
              </p>
            </>
          ) : (
            <p className="text-red-600">{state.text}</p>
          )}
        </div>
      )}

      {big && state?.ok && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black p-6 text-center text-white">
          <p className="text-4xl font-bold leading-snug md:text-6xl">{state.text}</p>
          <button onClick={() => setBig(false)} className="mt-10 rounded-full border border-white px-6 py-2">Close</button>
        </div>
      )}
    </div>
  );
}