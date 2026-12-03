import AuthForm from '@/components/AuthForm';

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-200 to-amber-100 p-6">
      <AuthForm mode="login" locale={locale} />
    </main>
  );
}