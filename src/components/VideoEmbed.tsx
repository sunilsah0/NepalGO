import { useTranslations } from 'next-intl';
import { youtubeId } from '@/lib/video';

export default function VideoEmbed({ url, title }: { url: string; title: string }) {
  const t = useTranslations('Watch');
  const id = youtubeId(url);

  if (id) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}`}
          title={title}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="h-full w-full"
        />
      </div>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="inline-block rounded-full border border-slate-300 px-4 py-2 text-sm underline"
    >
      {t('watchVideo')} ↗
    </a>
  );
}