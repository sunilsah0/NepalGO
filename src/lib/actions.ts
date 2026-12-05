'use server';

import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { AuthError } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { db } from '@/lib/db';
import { signIn } from '@/auth';
import { routing } from '@/i18n/routing';

const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['USER', 'VENDOR', 'CREATOR']),
  locale: z.enum(['en', 'ne', 'hi', 'sv', 'zh']),
});

export async function signup(_prev: string | null, formData: FormData) {
  const t = await getTranslations('Msg');
  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return t('fillAll');

  const { name, password, role, locale } = parsed.data;
  const email = parsed.data.email.toLowerCase();

  const exists = await db.user.findUnique({ where: { email } });
  if (exists) return t('emailTaken');

  await db.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10), role, locale },
  });

  const home = role === 'USER' ? '' : role.toLowerCase();
  await signIn('credentials', { email, password, redirectTo: `/${locale}/${home}` });
  return null;
}

export async function login(_prev: string | null, formData: FormData) {
  const t = await getTranslations('Msg');
  const asked = String(formData.get('locale') ?? 'en');
  const locale = (routing.locales as readonly string[]).includes(asked) ? asked : 'en';
  const email = String(formData.get('email') ?? '').toLowerCase();

  const u = await db.user.findUnique({ where: { email }, select: { role: true } });
  const home = u && u.role !== 'USER' ? u.role.toLowerCase() : '';

  try {
    await signIn('credentials', {
      email,
      password: formData.get('password'),
      redirectTo: `/${locale}/${home}`,
    });
  } catch (e) {
    if (e instanceof AuthError) return t('wrongLogin');
    throw e;
  }
  return null;
}