'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { db } from '@/lib/db';

type R = { ok: boolean; msg: string };

export async function saveReview(_prev: R | null, formData: FormData): Promise<R | null> {
  const session = await auth();
  if (!session?.user) return { ok: false, msg: 'Please log in first.' };

  const parsed = z
    .object({
      listingId: z.string().min(1),
      rating: z.coerce.number().int().min(1).max(5),
      comment: z.string().min(3).max(1000),
    })
    .safeParse(Object.fromEntries(formData));

  if (!parsed.success) return { ok: false, msg: 'Choose 1 to 5 stars and write a short comment.' };

  const { listingId, rating, comment } = parsed.data;
  const trip = await db.booking.findFirst({
    where: { userId: session.user.id, listingId, status: 'CONFIRMED' },
  });
  if (!trip) return { ok: false, msg: 'Only travelers with a confirmed booking can review.' };

  await db.review.upsert({
    where: { userId_listingId: { userId: session.user.id, listingId } },
    update: { rating, comment },
    create: { userId: session.user.id, listingId, rating, comment },
  });

  revalidatePath('/', 'layout');
  return { ok: true, msg: 'Thank you! Your review is saved.' };
}