import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { Inter, Noto_Sans_Devanagari } from 'next/font/google';
import { routing } from '@/i18n/routing';
import '../globals.css';
import PwaRegister from '@/components/PwaRegister';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const deva = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-deva', display: 'swap' });

export const metadata = {
  title: 'NepalGo – All of Nepal in one platform',
  description: 'Hotels, treks, tours, guides, an AI trip planner, translator and SOS tools for Nepal.',
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return (
    <html lang={locale} className={`${inter.variable} ${deva.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      <body suppressHydrationWarning>
        <PwaRegister />
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
      </body>
    </html>
  );
}