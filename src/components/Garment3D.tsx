'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * The house cut, built and lit in real WebGL.
 *
 * three.js is imported dynamically so it never blocks first paint, the canvas is
 * only built when the panel comes near the viewport, and a device that cannot
 * hold the frame rate keeps the still photograph instead. Under
 * prefers-reduced-motion the garment is shown but does not move on its own.
 *
 * The object is geometry, not a photograph: a tailor's form carrying the house
 * jacket, open at the front, in bone plaster with brass buttons, on a stone
 * plinth. It is turned with a drag (pointer events, so touch and mouse work).
 */

type Props = {
  posterSrc: string;
  posterSrcSet?: string;
  alt: string;
  className?: string;
  label?: string;
  hint?: string;
};

export default function Garment3D({ posterSrc, posterSrcSet, alt, className = '', label, hint }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<'idle' | 'live' | 'still'>('idle');

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let cleanup = () => {};

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const start = async () => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') ?? probe.getContext('webgl');
      if (!gl) {
        setState('still');
        return;
      }

      const THREE = await import('three');
      if (cancelled) return;

      const width = host.clientWidth || 360;
      const height = host.clientHeight || 450;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.02;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.style.position = 'absolute';
      renderer.domElement.style.inset = '0';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'pan-y';
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 20);
      camera.position.set(0, 0.98, 3.2);
      camera.lookAt(0, 0.8, 0);

      // A small studio, painted in-page: dark walls, one bright window and a warm
      // bounce, which is what gives the plaster its shape and the brass its glint.
      const envCanvas = document.createElement('canvas');
      envCanvas.width = 128;
      envCanvas.height = 64;
      const ctx = envCanvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 0, 64);
        grad.addColorStop(0, '#4a5058');
        grad.addColorStop(0.5, '#1a1c20');
        grad.addColorStop(1, '#08080a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 64);
        const windowLight = ctx.createRadialGradient(38, 16, 1, 38, 16, 26);
        windowLight.addColorStop(0, 'rgba(255,250,242,1)');
        windowLight.addColorStop(1, 'rgba(255,250,242,0)');
        ctx.fillStyle = windowLight;
        ctx.fillRect(0, 0, 128, 64);
        const warm = ctx.createRadialGradient(106, 42, 1, 106, 42, 22);
        warm.addColorStop(0, 'rgba(192,113,58,0.8)');
        warm.addColorStop(1, 'rgba(192,113,58,0)');
        ctx.fillStyle = warm;
        ctx.fillRect(0, 0, 128, 64);
      }
      const envTexture = new THREE.CanvasTexture(envCanvas);
      envTexture.mapping = THREE.EquirectangularReflectionMapping;
      envTexture.colorSpace = THREE.SRGBColorSpace;
      scene.environment = envTexture;

      const key = new THREE.DirectionalLight(0xfff5e8, 2.9);
      key.position.set(1.9, 3.0, 2.7);
      const fill = new THREE.DirectionalLight(0xa8bcd6, 1.1);
      fill.position.set(-2.6, 1.0, 1.9);
      const rim = new THREE.DirectionalLight(0xd08a4a, 2.6);
      rim.position.set(-1.9, 1.8, -2.2);
      const top = new THREE.DirectionalLight(0xffffff, 0.45);
      top.position.set(0, 4, 0.7);
      const ambient = new THREE.HemisphereLight(0x3d434c, 0x090908, 0.8);
      scene.add(key, fill, rim, top, ambient);

      const garment = new THREE.Group();
      scene.add(garment);

      // Bone plaster for the body of the cut, a shade deeper at the edges, so the
      // garment reads as a sculpted form rather than a costume.
      const plaster = new THREE.MeshPhysicalMaterial({
        color: 0xd9cfbe,
        roughness: 0.6,
        metalness: 0,
        sheen: 0.7,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color(0xfff6ea),
        clearcoat: 0.1,
        clearcoatRoughness: 0.7,
        envMapIntensity: 1.05,
        side: THREE.DoubleSide,
      });
      const plasterEdge = new THREE.MeshPhysicalMaterial({
        color: 0xc4b8a4,
        roughness: 0.55,
        metalness: 0,
        sheen: 0.7,
        sheenRoughness: 0.45,
        sheenColor: new THREE.Color(0xfff6ea),
        clearcoat: 0.12,
        clearcoatRoughness: 0.65,
        envMapIntensity: 1.15,
        side: THREE.DoubleSide,
      });
      const brass = new THREE.MeshStandardMaterial({ color: 0xb07a3f, roughness: 0.26, metalness: 1, envMapIntensity: 1.5 });
      const stone = new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.9, metalness: 0.08 });

      // ---- the body: a turned profile, wider than it is deep, open in a V
      const PROFILE: [number, number][] = [
        [0.02, 0.29],
        [0.12, 0.297],
        [0.34, 0.286],
        [0.6, 0.268],
        [0.78, 0.282],
        [0.95, 0.315],
        [1.15, 0.322],
        [1.27, 0.302],
        [1.33, 0.245],
        [1.38, 0.16],
        [1.42, 0.108],
        [1.46, 0.102],
      ];
      const TOP = 1.46;
      const V_BOTTOM = 0.86;
      const V_MAX = 0.5;
      const rAt = (y: number) => {
        const first = PROFILE[0] ?? [0.02, 0.29];
        if (y <= first[0]) return first[1];
        for (let i = 1; i < PROFILE.length; i += 1) {
          const lo = PROFILE[i - 1] ?? first;
          const hi = PROFILE[i] ?? first;
          if (y <= hi[0]) {
            const t = (y - lo[0]) / (hi[0] - lo[0] || 1);
            return lo[1] + (hi[1] - lo[1]) * t;
          }
        }
        return (PROFILE[PROFILE.length - 1] ?? first)[1];
      };
      const openingAt = (y: number) =>
        y <= V_BOTTOM ? 0 : Math.min(V_MAX, V_MAX * Math.pow((y - V_BOTTOM) / (TOP - V_BOTTOM), 0.75));
      const shoulderWidth = (y: number) => 1 + 0.17 * Math.exp(-Math.pow((y - 1.29) / 0.08, 2));

      const shell = (o: { scale: number; y0: number; y1: number; th0: number; th1: number; open: boolean; rows: number; cols: number }) => {
        const positions: number[] = [];
        const indices: number[] = [];
        for (let i = 0; i <= o.rows; i += 1) {
          const y = o.y0 + ((o.y1 - o.y0) * i) / o.rows;
          const r = rAt(y) * o.scale;
          const w = shoulderWidth(y);
          for (let j = 0; j <= o.cols; j += 1) {
            const th = o.th0 + ((o.th1 - o.th0) * j) / o.cols;
            positions.push(r * Math.sin(th) * w, y, 0.62 * r * Math.cos(th));
          }
        }
        for (let i = 0; i < o.rows; i += 1) {
          const ym = o.y0 + ((o.y1 - o.y0) * (i + 0.5)) / o.rows;
          const gap = o.open ? openingAt(ym) : 0;
          for (let j = 0; j < o.cols; j += 1) {
            const thm = o.th0 + ((o.th1 - o.th0) * (j + 0.5)) / o.cols;
            if (gap > 0 && Math.abs(thm) < gap) continue;
            const a = i * (o.cols + 1) + j;
            const b = a + 1;
            const c = a + o.cols + 1;
            const d = c + 1;
            indices.push(a, c, b, b, c, d);
          }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        g.setIndex(indices);
        g.computeVertexNormals();
        return g;
      };

      const body = new THREE.Mesh(shell({ scale: 1, y0: 0.02, y1: TOP, th0: -Math.PI, th1: Math.PI, open: true, rows: 96, cols: 176 }), plaster);
      garment.add(body);

      // ---- collar band and a short form neck, closing the top of the cut
      const collarBand = new THREE.Mesh(new THREE.CylinderGeometry(0.107, 0.114, 0.09, 44, 1, true), plasterEdge);
      collarBand.position.y = 1.475;
      garment.add(collarBand);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.079, 0.086, 0.13, 32, 1, true), plaster);
      neck.position.y = 1.52;
      const neckTop = new THREE.Mesh(new THREE.SphereGeometry(0.079, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), plaster);
      neckTop.position.y = 1.585;

      // ---- sleeves, tucked into the shoulder and hanging with a cuff
      for (const side of [-1, 1]) {
        const arm = new THREE.Group();
        arm.position.set(side * 0.288, 1.31, 0);
        arm.rotation.z = side * 0.05;
        const head = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 18), plaster);
        head.scale.set(0.092, 0.078, 0.098);
        head.position.y = -0.02;
        arm.add(head);
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.099, 0.078, 0.74, 30, 1, true), plaster);
        sleeve.position.y = -0.36;
        arm.add(sleeve);
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.081, 0.081, 0.05, 30, 1, true), plasterEdge);
        cuff.position.y = -0.71;
        arm.add(cuff);
        garment.add(arm);
      }

      // ---- two brass buttons at the button stance
      for (const y of [0.6, 0.48]) {
        const button = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 20), brass);
        button.rotation.x = Math.PI / 2;
        button.position.set(0, y, 0.172);
        garment.add(button);
      }

      // ---- plinth and a soft contact shadow
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.09, 56), stone);
      plinth.position.y = -0.045;
      garment.add(plinth);

      const shadowCanvas = document.createElement('canvas');
      shadowCanvas.width = 128;
      shadowCanvas.height = 128;
      const shadowCtx = shadowCanvas.getContext('2d');
      if (shadowCtx) {
        const g = shadowCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
        g.addColorStop(0, 'rgba(0,0,0,0.6)');
        g.addColorStop(0.55, 'rgba(0,0,0,0.24)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        shadowCtx.fillStyle = g;
        shadowCtx.fillRect(0, 0, 128, 128);
      }
      const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
      const contact = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 1.5),
        new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }),
      );
      contact.rotation.x = -Math.PI / 2;
      contact.position.y = -0.09;
      garment.add(contact);

      // ---- turning: drag to take hold of it, a slow sway otherwise
      let userY = -0.16;
      let currentY = userY;
      let phase = 0;
      let dragging = false;
      let lastX = 0;
      let velocity = 0;
      const canvas = renderer.domElement;
      canvas.style.cursor = 'grab';

      const onDown = (event: PointerEvent) => {
        dragging = true;
        lastX = event.clientX;
        velocity = 0;
        canvas.style.cursor = 'grabbing';
        canvas.setPointerCapture(event.pointerId);
      };
      const onMove = (event: PointerEvent) => {
        if (!dragging) return;
        const dx = event.clientX - lastX;
        lastX = event.clientX;
        userY += dx * 0.009;
        velocity = dx * 0.009;
      };
      const onUp = (event: PointerEvent) => {
        dragging = false;
        canvas.style.cursor = 'grab';
        if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      };
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onUp);

      let visible = true;
      const visibility = new IntersectionObserver((entries) => {
        for (const entry of entries) visible = entry.isIntersecting;
      });
      visibility.observe(host);

      // Quality gate measured on the GPU clock, not on the animation clock, so a
      // backgrounded tab or a throttled browser cannot be mistaken for a slow phone.
      const glCtx = renderer.getContext();
      let frames = 0;
      let gpuTotal = 0;
      let gpuCount = 0;
      let last = performance.now();
      let raf = 0;

      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        const delta = Math.min(now - last, 100);
        last = now;
        if (!visible) return;

        if (!dragging) {
          userY += velocity;
          velocity *= 0.93;
        }
        phase += delta * 0.00016;
        const sway = reduced ? 0 : Math.sin(phase) * 0.24;
        currentY += (userY + sway - currentY) * 0.08;
        garment.rotation.y = currentY;

        if (frames >= 24 && frames < 72) {
          const started = performance.now();
          renderer.render(scene, camera);
          glCtx.finish();
          gpuTotal += performance.now() - started;
          gpuCount += 1;
          if (frames === 71) {
            const average = gpuTotal / Math.max(gpuCount, 1);
            if (average > 34) {
              setState('still');
              cleanup();
              return;
            }
            if (average > 15 && pixelRatio > 1) {
              pixelRatio = 1;
              renderer.setPixelRatio(pixelRatio);
              renderer.setSize(width, height, false);
            }
          }
        } else {
          renderer.render(scene, camera);
        }

        frames += 1;
      };

      const resize = () => {
        const w = host.clientWidth || width;
        const h = host.clientHeight || height;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(host);

      garment.rotation.y = currentY;
      renderer.render(scene, camera);
      setState('live');
      raf = requestAnimationFrame(tick);

      cleanup = () => {
        cancelAnimationFrame(raf);
        observer.disconnect();
        visibility.disconnect();
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
        scene.traverse((object) => {
          const mesh = object as { geometry?: { dispose: () => void }; material?: { dispose?: () => void } };
          mesh.geometry?.dispose();
          mesh.material?.dispose?.();
        });
        shadowTexture.dispose();
        envTexture.dispose();
        renderer.dispose();
        if (canvas.parentNode === host) host.removeChild(canvas);
      };
    };

    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            watcher.disconnect();
            start().catch(() => setState('still'));
          }
        }
      },
      { rootMargin: '200px' },
    );
    watcher.observe(host);

    return () => {
      cancelled = true;
      watcher.disconnect();
      cleanup();
    };
  }, []);

  return (
    <div ref={hostRef} className={`relative overflow-hidden ${className}`}>
      <img
        src={posterSrc}
        srcSet={posterSrcSet}
        alt={alt}
        className={`h-full w-full object-cover transition-opacity duration-700 ${state === 'live' ? 'opacity-20' : 'opacity-100'}`}
      />
      {state === 'live' ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
          <p className="text-[9px] uppercase tracking-[0.36em] text-brass">{label ?? 'The cut, in 3D'}</p>
          <p className="text-[10px] text-ink/45">{hint ?? 'Drag to turn'}</p>
        </div>
      ) : null}
    </div>
  );
}
