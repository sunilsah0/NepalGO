'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Journey runs from z = +80 (Himalaya) to z = -300 (Terai).
function zones(z: number) {
  const wh = smooth(-80, 0, z); // 1 in the Himalayan zone
  const wt = 1 - smooth(-200, -130, z); // 1 in the Terai zone
  const amp = 40 * wh + 12 * (1 - wh) * (1 - wt) + 1.5 * wt;
  return { wh, wt, amp };
}

function heightAt(x: number, z: number) {
  const { amp } = zones(z);
  const base =
    Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.04) +
    Math.sin(x * 0.1 + z * 0.06) * 0.5 +
    Math.sin(x * 0.21 - z * 0.17) * 0.25;
  const valley = 0.25 + 0.75 * smooth(8, 60, Math.abs(x)); // low valley along the camera path
  return amp * Math.pow(Math.abs(base), 1.2) * valley;
}

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SKY = [0xf2b07f, 0x8fc4ec, 0x9bd1c4, 0xeccf8a].map((c) => new THREE.Color(c));

function skyAt(p: number, out: THREE.Color) {
  const f = p * (SKY.length - 1);
  const i = Math.min(SKY.length - 2, Math.floor(f));
  return out.copy(SKY[i]).lerp(SKY[i + 1], f - i);
}

export default function CinematicScene() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !small });
    } catch {
      el.style.background = 'linear-gradient(#8fc4ec, #eccf8a)';
      el.style.opacity = '1';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bg = new THREE.Color(SKY[0]);
    scene.background = bg;
    scene.fog = new THREE.Fog(bg, 60, 260);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.5, 600);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 0.9));
    const sunLight = new THREE.DirectionalLight(0xfff1cf, 1.4);
    sunLight.position.set(-60, 90, 40);
    scene.add(sunLight);

    const rand = rng(7);

    // Terrain: low-poly mountains, hills and plain, coloured by height and zone
    const geo = new THREE.PlaneGeometry(360, 380, small ? 120 : 180, small ? 130 : 190);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -110);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const snow = new THREE.Color(0xffffff);
    const rock = new THREE.Color(0x8b9099);
    const grass = new THREE.Color(0x4f8f48);
    const plain = new THREE.Color(0xa6c35a);
    const low = new THREE.Color();
    const high = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = heightAt(x, z);
      pos.setY(i, h);

      const { wh, wt, amp } = zones(z);
      const r = h / (amp + 0.001);
      low.copy(grass).lerp(plain, wt);
      high.copy(grass).lerp(rock, smooth(0.2, 0.4, r)).lerp(snow, smooth(0.45, 0.65, r));
      low.lerp(high, wh);

      const j = 0.92 + rand() * 0.16;
      colors[i * 3] = low.r * j;
      colors[i * 3 + 1] = low.g * j;
      colors[i * 3 + 2] = low.b * j;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    scene.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));

    // Trees on the hills and the plain
    const treeCount = small ? 250 : 600;
    const trees = new THREE.InstancedMesh(
      new THREE.ConeGeometry(1.0, 3.6, 5 ),
      new THREE.MeshLambertMaterial({ color: 0x2c6a3a, flatShading: true }),
      treeCount,
    );
    trees.frustumCulled = false;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let placed = 0; placed < treeCount; ) {
      const x = (rand() - 0.5) * 220;
      const z = -40 - rand() * 255;
      if (Math.abs(x) < 5) continue;
      const s = 0.7 + rand() * 0.9;
      m.compose(new THREE.Vector3(x, heightAt(x, z) + 1.8 * s, z), q, new THREE.Vector3(s, s, s));
      trees.setMatrixAt(placed++, m);
    }
    scene.add(trees);

    // Snow and cloud dust
    const pc = small ? 300 : 700;
    const pp = new Float32Array(pc * 3);
    for (let i = 0; i < pc; i++) {
      pp[i * 3] = (rand() - 0.5) * 280;
      pp[i * 3 + 1] = rand() * 70;
      pp[i * 3 + 2] = 80 - rand() * 380;
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    const dust = new THREE.Points(
      pg,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.7, transparent: true, opacity: 0.7, depthWrite: false }),
    );
    dust.frustumCulled = false;
    scene.add(dust);

    // The sun on the far horizon
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(14, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff1c4, fog: false }),
    );
    sun.position.set(-45, 60, -340);
    scene.add(sun);

    // Camera flight path
    const camPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 78, 90),
      new THREE.Vector3(0, 42, -20),
      new THREE.Vector3(0, 24, -110),
      new THREE.Vector3(0, 11, -235),
    ]);
    const lookPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 30, -30),
      new THREE.Vector3(0, 14, -95),
      new THREE.Vector3(0, 7, -175),
      new THREE.Vector3(0, 4, -300),
    ]);

    let target = 0;
    let current = 0;
    let mx = 0;
    let raf = 0;

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };
    const onMove = (e: PointerEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      onScroll();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('resize', onResize);
    onScroll();

    const clock = new THREE.Clock();
    const p = new THREE.Vector3();
    const look = new THREE.Vector3();

    const frame = () => {
      const t = clock.getElapsedTime();
      current += (target - current) * (reduce ? 1 : 0.06);

      camPath.getPoint(current, p);
      lookPath.getPoint(current, look);
      camera.position.set(p.x + (reduce ? 0 : mx * 3), p.y + (reduce ? 0 : Math.sin(t * 0.6) * 0.4), p.z);
      camera.lookAt(look);

      skyAt(current, bg);
      (scene.fog as THREE.Fog).color.copy(bg);

      if (!reduce) {
        dust.position.set(Math.sin(t * 0.05) * 5, Math.sin(t * 0.2) * 2, 0);
      }
      renderer.render(scene, camera);
      el.style.opacity = '1';
      raf = requestAnimationFrame(frame);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mount} aria-hidden className="fixed inset-0 z-0 opacity-0 transition-opacity duration-1000" />;
}