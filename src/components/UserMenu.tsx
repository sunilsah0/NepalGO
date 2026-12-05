import { getTranslations } from 'next-intl/server';
import { auth, signOut } from '@/auth';
import { Link } from '@/i18n/navigation';

export default async function UserMenu() {
  const session = await auth();
  const th = await getTranslations('Home');
  const tp = await getTranslations('Portal');
  const tn = await getTranslations('Nav');

  if (!session?.user) {
    return <Link href="/login" className="underline">{th('login')}</Link>;
  }

  const role = session.user.role;
  const href =
    role === 'ADMIN' ? '/admin' : role === 'VENDOR' ? '/vendor' : role === 'CREATOR' ? '/creator' : '/bookings';
  const label = role === 'USER' ? tn('myBookings') : tp('dashboard');

  return (
    <div className="flex items-center gap-3">
      <Link href={href} className="underline">{label}</Link>
      <form
        action={async () => {
          'use server';
          await signOut({ redirectTo: '/' });
        }}
      >
        <button className="rounded-full border border-white/50 px-3 py-1 text-xs">{tp('logout')}</button>
      </form>
    </div>
  );
}