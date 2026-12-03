import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { db } from '@/lib/db';
import { Link } from '@/i18n/navigation';
import BookingForm from '@/components/BookingForm';
import ReviewForm from '@/components/ReviewForm';
import Stars from '@/components/Stars';
import VideoEmbed from '@/components/VideoEmbed';
import LangSwitcher from '@/components/LangSwitcher';

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTranslations('Listing');
  const tc = await getTranslations('Cat');
  const tr = await getTranslations('Reg');
  const trv = await getTranslations('Reviews');
  const tw = await getTranslations('Watch');

  const l = await db.listing.findUnique({ where: { id }, include: { vendor: true } });
  if (!l || l.status !== 'APPROVED' || l.vendor.status !== 'APPROVED') notFound();

  const session = await auth();
  const reviews = await db.review.findMany({
    where: { listingId: id },
    include: { user: true },
    orderBy: { createdAt: 'desc' },
  });
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const posts = await db.creatorPost.findMany({
    where: { listingId: id, status: 'APPROVED' },
    include: { user: true },
    orderBy: { createdAt: 'desc' },
    take: 4,
  });

  const myTrip = session?.user
    ? await db.booking.findFirst({
        where: { userId: session.user.id, listingId: id, status: 'CONFIRMED' },
      })
    : null;
  const mine = session?.user ? reviews.find((r) => r.userId === session.user.id) : undefined;

  const phone = l.vendor.whatsapp.replace(/\D/g, '');
  const wa = `https://wa.me/${phone}?text=${encodeURIComponent(`Hi, I am interested in: ${l.title}`)}`;

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-100 to-amber-50 p-6 text-slate-900 md:p-10">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/explore" className="underline">← {t('back')}</Link>
        <LangSwitcher />
      </div>

      <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          {l.imageUrl ? (
            <img src={l.imageUrl} alt={l.title} className="h-72 w-full rounded-2xl object-cover" />
          ) : (
            <div className="h-72 rounded-2xl bg-gradient-to-br from-sky-200 to-emerald-200" />
          )}
          <div className="mt-4 text-sm text-slate-500">{tc(l.category)} · {tr(l.region)}</div>
          <h1 className="mt-1 text-3xl font-bold">{l.title}</h1>
          <div className="text-slate-600">{t('by')} {l.vendor.businessName}</div>
          {reviews.length > 0 && (
            <div className="mt-1 text-sm">
              <Stars value={avg} /> {avg.toFixed(1)} <span className="text-slate-500">({reviews.length})</span>
            </div>
          )}
          <div className="mt-3 text-3xl font-bold">${l.priceUsd}</div>
          <p className="mt-4 whitespace-pre-line">{l.description}</p>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block rounded-full bg-green-600 px-6 py-3 font-semibold text-white"
          >
            {t('whatsapp')}
          </a>

          {posts.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-3 text-xl font-bold">{tw('videos')}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {posts.map((p) => (
                  <div key={p.id}>
                    <VideoEmbed url={p.videoUrl} title={p.title} />
                    <div className="mt-1 text-sm font-semibold">{p.title}</div>
                    <div className="text-xs text-slate-500">{tw('by')} {p.user.name.split(' ')[0]}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section id="reviews" className="mt-10">
            <h2 className="mb-3 text-xl font-bold">{trv('title')}</h2>
            {myTrip && (
              <div className="mb-4">
                <ReviewForm listingId={l.id} rating={mine?.rating} comment={mine?.comment} />
              </div>
            )}
            <div className="flex flex-col gap-3">
              {reviews.map((r) => (
                <div key={r.id} className="rounded-xl bg-white p-4 shadow">
                  <div className="flex items-center gap-2">
                    <Stars value={r.rating} />
                    <span className="text-sm font-semibold">{r.user.name.split(' ')[0]}</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-900">{trv('verified')}</span>
                  </div>
                  <p className="mt-1 text-sm">{r.comment}</p>
                </div>
              ))}
              {reviews.length === 0 && <p className="text-slate-600">{trv('none')}</p>}
            </div>
          </section>
        </div>

        <div>
          {session?.user ? (
            <BookingForm listingId={l.id} />
          ) : (
            <Link href="/login" className="block rounded-2xl bg-white p-6 text-center font-semibold shadow">
              {t('loginFirst')}
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}