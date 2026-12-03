'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { assertRole } from '@/lib/guard';

type R = { ok: boolean; msg: string };

export async function createPost(_prev: R | null, formData: FormData): Promise<R | null> {
  const user = await assertRole(['CREATOR']);

  const parsed = z
    .object({
      title: z.string().trim().min(3).max(120),
      videoUrl: z.string().trim().url().refine((u) => u.startsWith('https://')),
      note: z.string().trim().max(500),
      listingId: z.string(),
    })
    .safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { ok: false, msg: 'Please add a title and a full video link that starts with https://' };
  }

  const { listingId, ...rest } = parsed.data;
  let linked: string | null = null;
  if (listingId) {
    const l = await db.listing.findFirst({ where: { id: listingId, status: 'APPROVED' } });
    if (!l) return { ok: false, msg: 'That listing is not available.' };
    linked = l.id;
  }

  await db.creatorPost.create({ data: { userId: user.id, listingId: linked, ...rest } });

  revalidatePath('/', 'layout');
  return { ok: true, msg: 'Saved. It becomes public after the admin approves it.' };
}