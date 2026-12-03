'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { db } from '@/lib/db';
import { assertRole } from '@/lib/guard';

type R = { ok: boolean; msg: string };

export async function createBooking(_prev: R | null, formData: FormData): Promise<R | null> {
  const t = await getTranslations('Msg');
  const session = await auth();
  if (!session?.user) return { ok: false, msg: t('loginFirst') };

  const parsed = z
    .object({
      listingId: z.string().min(1),
      date: z.string().min(1),
      guests: z.coerce.number().int().min(1).max(50),
      payMode: z.enum(['PAY_NOW', 'PAY_LATER']),
    })
    .safeParse(Object.fromEntries(formData));

  if (!parsed.success) return { ok: false, msg: t('bookInvalid') };

  const date = new Date(parsed.data.date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (Number.isNaN(date.getTime()) || date < today) {
    return { ok: false, msg: t('dateFuture') };
  }

  const listing = await db.listing.findUnique({
    where: { id: parsed.data.listingId },
    include: { vendor: true },
  });
  if (!listing || listing.status !== 'APPROVED' || listing.vendor.status !== 'APPROVED') {
    return { ok: false, msg: t('notAvailable') };
  }

  await db.booking.create({
    data: {
      userId: session.user.id,
      listingId: listing.id,
      date,
      guests: parsed.data.guests,
      payMode: parsed.data.payMode,
    },
  });

  revalidatePath('/', 'layout');
  return { ok: true, msg: parsed.data.payMode === 'PAY_NOW' ? t('sentPayNow') : t('sentPayLater') };
}

export async function setBookingStatus(id: string, status: 'CONFIRMED' | 'CANCELLED') {
  const user = await assertRole(['VENDOR']);
  await db.booking.updateMany({
    where: { id, listing: { vendor: { userId: user.id } } },
    data: { status },
  });
  revalidatePath('/', 'layout');
}