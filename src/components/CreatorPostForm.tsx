'use client';

import { useActionState } from 'react';
import { createPost } from '@/lib/creator-actions';

export default function CreatorPostForm({ listings }: { listings: { id: string; title: string }[] }) {
  const [state, action, pending] = useActionState(createPost, null);
  const input = 'w-full rounded border border-slate-300 px-3 py-2';

  return (
    <form action={action} className="flex flex-col gap-3 rounded-2xl bg-white p-6 shadow">
      <h2 className="text-lg font-bold">Share a video</h2>
      <input name="title" placeholder="Title, e.g. Street food in Patan" className={input} required />
      <input name="videoUrl" placeholder="Video link, e.g. https://www.youtube.com/watch?v=..." className={input} required />
      <textarea name="note" rows={3} placeholder="A short description for travelers" className={input} />
      <label className="text-sm">Link to a listing (optional)
        <select name="listingId" defaultValue="" className={input}>
          <option value="">No link</option>
          {listings.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
        </select>
      </label>
      {state && <p className={state.ok ? 'text-sm text-emerald-700' : 'text-sm text-red-600'}>{state.msg}</p>}
      <button disabled={pending} className="rounded-full bg-fuchsia-700 px-5 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? 'Saving...' : 'Submit for approval'}
      </button>
    </form>
  );
}