'use client';

import { useRef } from 'react';
import { Link } from '@/i18n/navigation';

type Props = { title: string; text: string; icon: string; href?: string };

export default function TiltCard({ title, text, icon, href }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  function move(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(10px)`;
  }

  function leave() {
    if (ref.current) ref.current.style.transform = '';
  }

  const body = (
    <div className="p-5">
      <div className="text-3xl">{icon}</div>
      <div className="mt-2 text-lg font-bold">{title}</div>
      <p className="mt-1 text-sm text-white/85">{text}</p>
    </div>
  );

  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className="rounded-2xl border border-white/30 bg-black/35 text-white shadow-xl backdrop-blur-md transition-transform duration-200"
    >
      {href ? <Link href={href} className="block h-full">{body}</Link> : body}
    </div>
  );
}