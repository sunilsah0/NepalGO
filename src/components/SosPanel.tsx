'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { NEPAL_NUMBERS } from '@/lib/emergency';

type Contact = { name: string; phone: string };
type Pos = { lat: number; lon: number; acc: number };
type Status = 'idle' | 'locating' | 'ok' | 'denied' | 'fail';

const KEY = 'nepalgo_contacts';

function subscribe(cb: () => void) {
  window.addEventListener('storage', cb);
  window.addEventListener('nepalgo-contacts', cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener('nepalgo-contacts', cb);
  };
}
const readRaw = () => localStorage.getItem(KEY) ?? '[]';
const serverRaw = () => '[]';

function save(list: Contact[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event('nepalgo-contacts'));
}

export default function SosPanel() {
  const t = useTranslations('Sos');

  const raw = useSyncExternalStore(subscribe, readRaw, serverRaw);
  const contacts = useMemo<Contact[]>(() => {
    try {
      const v = JSON.parse(raw);
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  }, [raw]);
  const canShare = useSyncExternalStore(
    () => () => {},
    () => 'share' in navigator,
    () => false,
  );

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [copied, setCopied] = useState(false);

  const input = 'w-full rounded border border-slate-300 px-3 py-2 text-slate-900';

  function locate() {
    if (!('geolocation' in navigator)) {
      setStatus('fail');
      return;
    }
    setStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPos({ lat: p.coords.latitude, lon: p.coords.longitude, acc: Math.round(p.coords.accuracy) });
        setStatus('ok');
      },
      (e) => setStatus(e.code === e.PERMISSION_DENIED ? 'denied' : 'fail'),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  }

  const msg = pos
    ? `${t('smsText')} ${pos.lat.toFixed(5)}, ${pos.lon.toFixed(5)} https://www.openstreetmap.org/?mlat=${pos.lat}&mlon=${pos.lon}#map=16/${pos.lat}/${pos.lon}`
    : '';

  async function share() {
    try {
      await navigator.share({ text: msg });
    } catch {
      /* the person closed the share sheet */
    }
  }

  function copy() {
    navigator.clipboard?.writeText(msg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function add(e: React.FormEvent) {
    e.preventDefault();
    const clean = phone.replace(/[\s-]/g, '');
    if (name.trim().length < 2 || !/^\+?[0-9]{8,15}$/.test(clean)) {
      setFormError(true);
      return;
    }
    setFormError(false);
    save([...contacts, { name: name.trim().slice(0, 40), phone: clean }].slice(0, 5));
    setName('');
    setPhone('');
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <section className="rounded-2xl bg-red-700 p-5 text-white shadow-lg">
        <h2 className="mb-3 text-xl font-bold">{t('numbers')}</h2>
        <div className="grid grid-cols-2 gap-3">
          {NEPAL_NUMBERS.map((n) => (
            <a key={n.key} href={`tel:${n.number}`} className="rounded-xl bg-white px-4 py-3 text-center text-red-700">
              <div className="text-3xl font-extrabold">{n.number}</div>
              <div className="text-sm font-semibold">{t(n.key)}</div>
            </a>
          ))}
        </div>
        <p className="mt-3 text-xs text-white/90">{t('numNote')}</p>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow">
        <h2 className="mb-3 text-xl font-bold">{t('loc')}</h2>
        <button onClick={locate} className="rounded-full bg-sky-700 px-5 py-2 font-semibold text-white">
          {status === 'locating' ? t('locating') : t('getLoc')}
        </button>
        {status === 'denied' && <p className="mt-3 text-sm text-red-600">{t('locDenied')}</p>}
        {status === 'fail' && <p className="mt-3 text-sm text-red-600">{t('locFail')}</p>}
        {status === 'ok' && pos && (
          <div className="mt-4">
            <p className="font-mono text-lg">{pos.lat.toFixed(5)}, {pos.lon.toFixed(5)}</p>
            <p className="text-sm text-slate-500">{t('accuracy', { m: pos.acc })}</p>
            <p className="mt-2 break-all rounded bg-slate-100 p-2 text-xs">{msg}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {contacts.map((c) => (
                <a
                  key={c.phone}
                  href={`sms:${c.phone}?&body=${encodeURIComponent(msg)}`}
                  className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  {t('smsTo', { name: c.name })}
                </a>
              ))}
              {canShare && (
                <button onClick={share} className="rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white">
                  {t('share')}
                </button>
              )}
              <button onClick={copy} className="rounded-full border border-slate-300 px-4 py-2 text-sm">
                {copied ? t('copied') : t('copy')}
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow">
        <h2 className="text-xl font-bold">{t('contacts')}</h2>
        <p className="mb-3 text-sm text-slate-500">{t('contactsNote')}</p>
        <div className="mb-4 flex flex-col gap-2">
          {contacts.map((c) => (
            <div key={c.phone} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
              <div>
                <div className="font-semibold">{c.name}</div>
                <div className="text-sm text-slate-500">{c.phone}</div>
              </div>
              <button
                onClick={() => save(contacts.filter((x) => x.phone !== c.phone))}
                className="text-sm text-red-600 underline"
              >
                {t('remove')}
              </button>
            </div>
          ))}
          {contacts.length === 0 && <p className="text-sm text-slate-500">{t('noContacts')}</p>}
        </div>
        {contacts.length < 5 && (
          <form onSubmit={add} className="flex flex-col gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('cname')} className={input} />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t('cphone')} inputMode="tel" className={input} />
            {formError && <p className="text-sm text-red-600">{t('badNumber')}</p>}
            <button className="rounded-full bg-slate-900 px-5 py-2 font-semibold text-white">{t('add')}</button>
          </form>
        )}
      </section>
    </div>
  );
}