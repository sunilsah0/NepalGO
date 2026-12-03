'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { assertRole } from '@/lib/guard';

export async function setVendorStatus(id: string, status: 'APPROVED' | 'REJECTED') {
  await assertRole(['ADMIN']);
  await db.vendor.update({ where: { id }, data: { status } });
  revalidatePath('/', 'layout');
}

export async function setListingStatus(id: string, status: 'APPROVED' | 'REJECTED') {
  await assertRole(['ADMIN']);
  await db.listing.update({ where: { id }, data: { status } });
  revalidatePath('/', 'layout');
}



export async function setPostStatus(id: string, status: 'APPROVED' | 'REJECTED') {
  await assertRole(['ADMIN']);
  await db.creatorPost.update({ where: { id }, data: { status } });
  revalidatePath('/', 'layout');
}