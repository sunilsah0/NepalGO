import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import LangSwitcher from '@/components/LangSwitcher';
import CinematicScene from '@/components/CinematicScene';
import Reveal from '@/components/Reveal';
import TiltCard from '@/components/TiltCard';
import ScrollProgress from '@/components/ScrollProgress';
import UserMenu from '@/components/UserMenu';

type ChapterProps = {
  tag: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  right?: boolean;
};

function Chapter({ tag, title, text, cta, href, right }: ChapterProps) {
  return (
    <section className={`flex min-h-screen items-center px-6 md:px-16 ${right ? 'justify-end' : ''}`}>
      <Reveal className="max-w-md rounded-3xl border border-white/30 bg-black/35 p-7 text-white shadow-2xl backdrop-blur-md">
        <div className="text-xs uppercase tracking-widest text-amber-200">{tag}</div>
        <h2 className="mt-2 text-3xl font-bold md:text-4xl">{title}</h2>
        <p className="mt-3 text-white/90">{text}</p>
        <Link href={href} className="mt-5 inline-block rounded-full bg-red-600 px-5 py-2 font-semibold text-white">
          {cta}
        </Link>
      </Reveal>
    </section>
  );
}

export default function Home() {
  const t = useTranslations('Home');
  const c = useTranslations('Cine');
  const n = useTranslations('Nav');
  const s = useTranslations('Sos');
  const mp = useTranslations('Map');
  const pill = 'rounded-full border border-white/40 bg-black/30 px-4 py-2 backdrop-blur';
  

  return (
    <main className="relative text-white">
      <CinematicScene />
       <ScrollProgress />
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[1] bg-gradient-to-b from-black/35 via-transparent to-black/45" />

      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-3 bg-black/25 px-4 py-3 backdrop-blur-md md:px-8">
        <Link href="/" className="text-xl font-bold">Nepal<span className="text-red-500">Go</span></Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/explore" className="hidden underline md:inline">{t('explore')}</Link>
          <Link href="/watch" className="hidden underline md:inline">{n('watch')}</Link>
          <UserMenu />
          <Link href="/sos" className="rounded-full bg-red-600 px-3 py-1 font-bold">{s('menu')}</Link>
          <Link href="/map" className="hidden underline md:inline">{mp('menu')}</Link>
          <LangSwitcher />
        </nav>
      </header>

      <div className="relative z-10">
        <section className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <h1 className="text-4xl font-extrabold drop-shadow-lg md:text-7xl">{t('title')}</h1>
          <p className="mt-4 max-w-xl text-lg drop-shadow-md md:text-xl">{t('subtitle')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/explore" className="rounded-full bg-red-600 px-7 py-3 font-semibold shadow-lg">{t('explore')}</Link>
            <Link href="/planner" className="rounded-full border border-white/70 bg-black/30 px-7 py-3 font-semibold backdrop-blur">
              {n('planner')}
            </Link>
          </div>
          <div className="absolute bottom-8 animate-bounce text-sm drop-shadow">↓ {c('scroll')}</div>
        </section>

        <Chapter tag={c('c1Tag')} title={c('c1Title')} text={c('c1Text')} cta={c('c1Cta')} href="/explore?region=HIMALAYAN" />
        <Chapter tag={c('c2Tag')} title={c('c2Title')} text={c('c2Text')} cta={c('c2Cta')} href="/explore?region=HILLY" right />
        <Chapter tag={c('c3Tag')} title={c('c3Title')} text={c('c3Text')} cta={c('c3Cta')} href="/explore?region=TERAI" />

        <section className="flex min-h-screen flex-col items-center justify-center px-6 py-20">
          <Reveal className="w-full max-w-5xl">
            <h2 className="mb-8 text-center text-3xl font-bold drop-shadow-lg md:text-5xl">{c('fTitle')}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <TiltCard icon="🤖" title={c('f1')} text={c('f1t')} href="/planner" />
              <TiltCard icon="🌐" title={c('f2')} text={c('f2t')} href="/translate" />
              <TiltCard icon="🎥" title={c('f3')} text={c('f3t')} href="/watch" />
              <TiltCard icon="🆘" title={c('f4')} text={c('f4t')} />
              <TiltCard icon="🆘" title={c('f4')} text={c('f4t')} href="/sos" />
            </div>
            <div className="mt-10 flex flex-wrap justify-center gap-3 text-sm">
              <Link href="/vendor" className={pill}>{t('vendor')}</Link>
              <Link href="/creator" className={pill}>{t('creator')}</Link>
              <Link href="/admin" className={pill}>{t('admin')}</Link>
              <Link href="/signup" className={pill}>{t('signup')}</Link>
              
            </div>
          </Reveal>
        </section>
      </div>
    </main>
  );
}