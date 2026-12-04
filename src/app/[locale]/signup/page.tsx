import AuthForm from '@/components/AuthForm';
import CinematicScene from '@/components/CinematicScene';
import { Link } from '@/i18n/navigation';

export default async function SignupPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <main className="relative min-h-screen">
      <CinematicScene />
      <div className="relative z-10 flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-4 block text-center text-3xl font-bold text-white drop-shadow">
            Nepal<span className="text-red-500">Go</span>
          </Link>
          <AuthForm mode="signup" locale={locale} />
        </div>
      </div>
    </main>
  );
}