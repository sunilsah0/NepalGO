'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { db } from '@/lib/db';

type R = { ok: boolean; msg: string };

export async function saveReview(_prev: R | null, formData: FormData): Promise<R | null> {
  const t = await getTranslations('Msg');
  const session = await auth();
  if (!session?.user) return { ok: false, msg: t('loginFirst') };

  const parsed = z
    .object({
      listingId: z.string().min(1),
      rating: z.coerce.number().int().min(1).max(5),
      comment: z.string().min(3).max(1000),
    })
    .safeParse(Object.fromEntries(formData));

  if (!parsed.success) return { ok: false, msg: t('reviewInvalid') };

  const { listingId, rating, comment } = parsed.data;
  const trip = await db.booking.findFirst({
    where: { userId: session.user.id, listingId, status: 'CONFIRMED' },
  });
  if (!trip) return { ok: false, msg: t('reviewNeedTrip') };

  await db.review.upsert({
    where: { userId_listingId: { userId: session.user.id, listingId } },
    update: { rating, comment },
    create: { userId: session.user.id, listingId, rating, comment },
  });

  revalidatePath('/', 'layout');
  return { ok: true, msg: t('reviewSaved') };
}