'use client';

import { useActionState, useState } from 'react';
import { createListing } from '@/lib/vendor-actions';

export default function ListingForm() {
  const [state, action, pending] = useActionState(createListing, null);
  const [img, setImg] = useState('');
  const [uploading, setUploading] = useState(false);
  const [upError, setUpError] = useState('');
  const input = 'w-full rounded border border-slate-300 px-3 py-2';

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUpError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? '');
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: 'POST', body: fd },
      );
      const data = await res.json();
      if (!data.secure_url) throw new Error('upload failed');
      setImg(data.secure_url);
    } catch {
      setUpError('Photo upload failed. Check your Cloudinary name and preset in .env, then restart.');
    }
    setUploading(false);
  }

  return (
    <form action={action} className="flex flex-col gap-3 rounded-2xl bg-white p-6 shadow">
      <h2 className="text-lg font-bold">Add a listing</h2>
      <input name="title" placeholder="Title, e.g. Annapurna Base Camp Trek 10 days" className={input} required />
      <textarea name="description" placeholder="What is included? Route, rooms, food, guide..." rows={4} className={input} required />
      <div className="grid grid-cols-2 gap-3">
        <select name="category" className={input} defaultValue="TREK">
          <option value="STAY">Hotel / homestay</option>
          <option value="TREK">Trek</option>
          <option value="TOUR">Tour package</option>
          <option value="TRANSPORT">Bus / transport</option>
          <option value="FLIGHT">Flight / helicopter</option>
          <option value="GUIDE">Guide</option>
        </select>
        <select name="region" className={input} defaultValue="HIMALAYAN">
          <option value="HIMALAYAN">Himalayan</option>
          <option value="HILLY">Hilly</option>
          <option value="TERAI">Terai</option>
        </select>
      </div>
      <input name="priceUsd" type="number" min={1} placeholder="Price in USD" className={input} required />
      <div>
        <input type="file" accept="image/*" onChange={upload} />
        {uploading && <p className="text-sm text-slate-500">Uploading...</p>}
        {upError && <p className="text-sm text-red-600">{upError}</p>}
        {img && <img src={img} alt="Preview" className="mt-2 h-32 rounded" />}
      </div>
      <input type="hidden" name="imageUrl" value={img} />
      {state && <p className={state.ok ? 'text-sm text-emerald-700' : 'text-sm text-red-600'}>{state.msg}</p>}
      <button disabled={pending || uploading} className="rounded-full bg-emerald-700 px-5 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? 'Saving...' : 'Save listing'}
      </button>
    </form>
  );
}