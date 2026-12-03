import { redirect } from 'next/navigation';
import { auth } from '@/auth';

export async function requireRole(locale: string, roles: string[]) {
  const session = await auth();
  if (!session?.user) redirect(`/${locale}/login`);
  if (!roles.includes(session.user.role)) redirect(`/${locale}`);
  return session.user;
}

export async function assertRole(roles: string[]) {
  const session = await auth();
  if (!session?.user || !roles.includes(session.user.role)) {
    throw new Error('Not allowed');
  }
  return session.user;
}