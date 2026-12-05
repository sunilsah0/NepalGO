'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { assertRole } from '@/lib/guard';

type R = { ok: boolean; msg: string };

export async function saveVendorProfile(_prev: R | null, formData: FormData): Promise<R | null> {
  const user = await assertRole(['VENDOR']);

  const raw = Object.fromEntries(formData) as Record<string, string>;
  raw.whatsapp = String(raw.whatsapp ?? '').replace(/[\s-]/g, '');

  const parsed = z
    .object({
      businessName: z.string().min(2).max(100),
      whatsapp: z.string().regex(/^\+?[0-9]{8,15}$/),
      description: z.string().max(1000),
    })
    .safeParse(raw);

  if (!parsed.success) {
    return { ok: false, msg: 'Enter a business name and a WhatsApp number with country code, like +9779800000000.' };
  }

  await db.vendor.upsert({
    where: { userId: user.id },
    update: parsed.data,
    create: { userId: user.id, ...parsed.data },
  });

  revalidatePath('/', 'layout');
  return { ok: true, msg: 'Saved.' };
}

export async function createListing(_prev: R | null, formData: FormData): Promise<R | null> {
  const user = await assertRole(['VENDOR']);

  const vendor = await db.vendor.findUnique({ where: { userId: user.id } });
  if (!vendor) return { ok: false, msg: 'Create your business profile first.' };
  if (vendor.status !== 'APPROVED') {
    return { ok: false, msg: 'The admin must approve your business before you can add listings.' };
  }

  const parsed = z
    .object({
      title: z.string().min(3).max(120),
      description: z.string().min(10).max(2000),
      category: z.enum(['STAY', 'TREK', 'TOUR', 'TRANSPORT', 'FLIGHT', 'GUIDE']),
      region: z.enum(['HIMALAYAN', 'HILLY', 'TERAI']),
      priceUsd: z.coerce.number().int().min(1).max(100000),
      imageUrl: z.string(),
      lat: z.string(),
      lon: z.string(),
    })
    .safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { ok: false, msg: 'Please fill every field. The description needs at least 10 characters.' };
  }

  const { imageUrl, lat, lon, ...rest } = parsed.data;
  const hasLat = lat.trim() !== '';
  const hasLon = lon.trim() !== '';
  if (hasLat !== hasLon) {
    return { ok: false, msg: 'Enter both latitude and longitude, or leave both empty.' };
  }

  let latN: number | null = null;
  let lonN: number | null = null;
  if (hasLat && hasLon) {
    latN = Number(lat);
    lonN = Number(lon);
    const inNepal =
      Number.isFinite(latN) && Number.isFinite(lonN) && latN >= 26 && latN <= 31 && lonN >= 79.5 && lonN <= 88.5;
    if (!inNepal) {
      return { ok: false, msg: 'The location must be inside Nepal. Example: 27.7172 and 85.3240.' };
    }
  }

  await db.listing.create({
    data: { vendorId: vendor.id, ...rest, imageUrl: imageUrl || null, lat: latN, lon: lonN },
  });

  revalidatePath('/', 'layout');
  return { ok: true, msg: 'Listing saved. It is now waiting for admin approval.' };
}