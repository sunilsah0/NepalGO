'use client';

import { useEffect, useRef } from 'react';
import { useLocale } from 'next-intl';
import 'maplibre-gl/dist/maplibre-gl.css';

type Point = { id: string; title: string; priceUsd: number; lat: number; lon: number };

export default function ListingsMap({ points, openLabel }: { points: Point[]; openLabel: string }) {
  const el = useRef<HTMLDivElement>(null);
  const locale = useLocale();

  useEffect(() => {
    const container = el.current;
    if (!container) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      const maplibregl = await import('maplibre-gl');
      if (cancelled) return;

      const map = new maplibregl.Map({
        container,
        style: 'https://tiles.openfreemap.org/styles/liberty',
        center: [84.1, 28.4],
        zoom: 5.6,
      });
      map.addControl(new maplibregl.NavigationControl(), 'top-right');
      map.addControl(
        new maplibregl.GeolocateControl({
          positionOptions: { enableHighAccuracy: true },
          trackUserLocation: true,
          showUserLocation: true,
        }),
        'top-right',
      );

      for (const p of points) {
        const box = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = p.title;
        const price = document.createElement('div');
        price.textContent = `$${p.priceUsd}`;
        const link = document.createElement('a');
        link.href = `/${locale}/listings/${p.id}`;
        link.textContent = openLabel;
        link.style.color = '#dc2626';
        link.style.textDecoration = 'underline';
        box.append(title, price, link);

        new maplibregl.Marker({ color: '#dc2626' })
          .setLngLat([p.lon, p.lat])
          .setPopup(new maplibregl.Popup({ offset: 24 }).setDOMContent(box))
          .addTo(map);
      }

      if (points.length > 0) {
        const bounds = new maplibregl.LngLatBounds();
        points.forEach((p) => bounds.extend([p.lon, p.lat]));
        map.fitBounds(bounds, { padding: 70, maxZoom: 11, duration: 0 });
      }

      cleanup = () => map.remove();
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [points, locale, openLabel]);

  return <div ref={el} className="h-[70vh] w-full overflow-hidden rounded-2xl shadow-lg" />;
}