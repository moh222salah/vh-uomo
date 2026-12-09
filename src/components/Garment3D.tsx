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
 * The object is geometry, not a photograph: a tailor's form wearing a two-piece
 * in wool, open at the front over a shirt and a silk tie, with lapels, brass
 * buttons and pocket flaps. It is turned with a drag (pointer events, so touch
 * and mouse both work).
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
      renderer.toneMappingExposure = 1.12;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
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
      // bounce. This is what gives the wool its sheen and the brass its glint.
      const envCanvas = document.createElement('canvas');
      envCanvas.width = 128;
      envCanvas.height = 64;
      const ctx = envCanvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 0, 64);
        grad.addColorStop(0, '#41464f');
        grad.addColorStop(0.5, '#16181c');
        grad.addColorStop(1, '#07070a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 64);
        const windowLight = ctx.createRadialGradient(40, 16, 1, 40, 16, 24);
        windowLight.addColorStop(0, 'rgba(255,248,238,1)');
        windowLight.addColorStop(1, 'rgba(255,248,238,0)');
        ctx.fillStyle = windowLight;
        ctx.fillRect(0, 0, 128, 64);
        const warm = ctx.createRadialGradient(104, 40, 1, 104, 40, 20);
        warm.addColorStop(0, 'rgba(192,113,58,0.7)');
        warm.addColorStop(1, 'rgba(192,113,58,0)');
        ctx.fillStyle = warm;
        ctx.fillRect(0, 0, 128, 64);
      }
      const envTexture = new THREE.CanvasTexture(envCanvas);
      envTexture.mapping = THREE.EquirectangularReflectionMapping;
      envTexture.colorSpace = THREE.SRGBColorSpace;
      scene.environment = envTexture;

      const key = new THREE.DirectionalLight(0xfff3e4, 3.6);
      key.position.set(2.0, 3.1, 2.6);
      const fill = new THREE.DirectionalLight(0x9aafcc, 1.3);
      fill.position.set(-2.6, 1.0, 1.8);
      const rim = new THREE.DirectionalLight(0xd08a4a, 2.4);
      rim.position.set(-1.8, 1.9, -2.3);
      const top = new THREE.DirectionalLight(0xffffff, 0.5);
      top.position.set(0, 4, 0.7);
      const ambient = new THREE.HemisphereLight(0x3d434c, 0x090908, 0.95);
      scene.add(key, fill, rim, top, ambient);

      const garment = new THREE.Group();
      scene.add(garment);

      const wool = new THREE.MeshPhysicalMaterial({
        color: 0x24282f,
        roughness: 0.56,
        metalness: 0,
        sheen: 1,
        sheenRoughness: 0.42,
        sheenColor: new THREE.Color(0x8d99ad),
        clearcoat: 0.2,
        clearcoatRoughness: 0.6,
        envMapIntensity: 1.2,
        side: THREE.DoubleSide,
      });
      const woolEdge = new THREE.MeshPhysicalMaterial({
        color: 0x2c313a,
        roughness: 0.48,
        metalness: 0,
        sheen: 1,
        sheenRoughness: 0.38,
        sheenColor: new THREE.Color(0x9aa7bc),
        clearcoat: 0.22,
        clearcoatRoughness: 0.55,
        envMapIntensity: 1.3,
        side: THREE.DoubleSide,
      });
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe9e2d4, roughness: 0.92, metalness: 0, side: THREE.DoubleSide });
      const silk = new THREE.MeshPhysicalMaterial({
        color: 0x6b2a26,
        roughness: 0.3,
        sheen: 1,
        sheenRoughness: 0.25,
        sheenColor: new THREE.Color(0xa65a4c),
        clearcoat: 0.35,
        clearcoatRoughness: 0.4,
        envMapIntensity: 1.35,
      });
      const brass = new THREE.MeshStandardMaterial({ color: 0xb07a3f, roughness: 0.26, metalness: 1, envMapIntensity: 1.5 });
      const stone = new THREE.MeshStandardMaterial({ color: 0x1c1a18, roughness: 0.9, metalness: 0.06 });
      const formMat = new THREE.MeshStandardMaterial({ color: 0x1f1c19, roughness: 0.85, metalness: 0 });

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
      const V_BOTTOM = 0.54;
      const V_MAX = 0.33;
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
        y <= V_BOTTOM ? 0 : Math.min(V_MAX, V_MAX * Math.pow((y - V_BOTTOM) / (TOP - V_BOTTOM), 0.8));
      const shoulderWidth = (y: number) => 1 + 0.16 * Math.exp(-Math.pow((y - 1.29) / 0.075, 2));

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

      const body = new THREE.Mesh(shell({ scale: 1, y0: 0.02, y1: TOP, th0: -Math.PI, th1: Math.PI, open: true, rows: 72, cols: 84 }), wool);
      garment.add(body);

      const shirtBody = new THREE.Mesh(shell({ scale: 0.93, y0: 0.5, y1: TOP, th0: -0.95, th1: 0.95, open: false, rows: 40, cols: 40 }), shirtMat);
      garment.add(shirtBody);

      // ---- collar band around the neck, shirt collar inside it, form neck above
      const collarBand = new THREE.Mesh(new THREE.CylinderGeometry(0.107, 0.113, 0.085, 44, 1, true), woolEdge);
      collarBand.position.y = 1.475;
      garment.add(collarBand);
      const shirtCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.093, 0.099, 0.08, 36, 1, true), shirtMat);
      shirtCollar.position.y = 1.5;
      garment.add(shirtCollar);
      const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.05, 8, 24), formMat);
      neck.position.y = 1.55;
      garment.add(neck);

      // ---- silk tie, laid down the shirt following the chest
      const tieShape = new THREE.Shape();
      const tiePts: [number, number][] = [
        [0.0, 0.0],
        [0.038, -0.005],
        [0.031, -0.058],
        [0.052, -0.1],
        [0.044, -0.37],
        [0.0, -0.47],
        [-0.044, -0.37],
        [-0.052, -0.1],
        [-0.031, -0.058],
        [-0.038, -0.005],
      ];
      const tieStart = tiePts[0] ?? [0, 0];
      tieShape.moveTo(tieStart[0], tieStart[1]);
      for (const [x, y] of tiePts.slice(1)) tieShape.lineTo(x, y);
      tieShape.closePath();
      const tie = new THREE.Mesh(
        new THREE.ExtrudeGeometry(tieShape, { depth: 0.014, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }),
        silk,
      );
      tie.position.set(0, 1.43, 0.07);
      tie.rotation.x = -0.27;
      garment.add(tie);

      // ---- lapels along the edge of the V, tilted to lie on the chest
      const lapelShape = (sign: number) => {
        const s = new THREE.Shape();
        const pts: [number, number][] = [
          [0.016, 0.012],
          [-0.085, 0.0],
          [-0.052, -0.13],
          [-0.072, -0.15],
          [-0.018, -0.33],
          [0.014, -0.29],
        ];
        const start = pts[0] ?? [0, 0];
        s.moveTo(sign * start[0], start[1]);
        for (const [x, y] of pts.slice(1)) s.lineTo(sign * x, y);
        s.closePath();
        return s;
      };
      for (const side of [-1, 1]) {
        const lapel = new THREE.Mesh(
          new THREE.ExtrudeGeometry(lapelShape(side), {
            depth: 0.016,
            bevelEnabled: true,
            bevelSize: 0.005,
            bevelThickness: 0.005,
            bevelSegments: 2,
          }),
          woolEdge,
        );
        lapel.position.set(side * 0.043, 1.4, 0.086);
        lapel.rotation.set(-0.34, -side * 0.1, 0);
        garment.add(lapel);
      }

      // ---- sleeves, tucked into the shoulder and hanging with a cuff
      for (const side of [-1, 1]) {
        const arm = new THREE.Group();
        arm.position.set(side * 0.3, 1.3, 0);
        arm.rotation.z = side * 0.055;
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.084, 0.72, 30, 1, true), wool);
        sleeve.position.y = -0.3;
        arm.add(sleeve);
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.086, 0.05, 30, 1, true), woolEdge);
        cuff.position.y = -0.645;
        arm.add(cuff);
        garment.add(arm);
      }

      // ---- brass buttons on the front edge, pockets, breast welt
      for (const y of [0.6, 0.48]) {
        const button = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 20), brass);
        button.rotation.x = Math.PI / 2;
        button.position.set(0, y, 0.172);
        garment.add(button);
      }
      for (const side of [-1, 1]) {
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.028, 0.014), woolEdge);
        flap.position.set(side * 0.15, 0.42, 0.15);
        flap.rotation.y = side * 0.3;
        garment.add(flap);
      }
      const welt = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.012), woolEdge);
      welt.position.set(0.134, 1.0, 0.176);
      welt.rotation.y = 0.28;
      garment.add(welt);

      // ---- plinth, a fine brass edge, and a soft contact shadow
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 0.08, 56), stone);
      plinth.position.y = -0.04;
      garment.add(plinth);
      const plinthEdge = new THREE.Mesh(new THREE.TorusGeometry(0.441, 0.0035, 8, 72), brass);
      plinthEdge.rotation.x = Math.PI / 2;
      plinthEdge.position.y = 0.001;
      garment.add(plinthEdge);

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
        new THREE.PlaneGeometry(1.6, 1.6),
        new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }),
      );
      contact.rotation.x = -Math.PI / 2;
      contact.position.y = -0.082;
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
        const sway = reduced ? 0 : Math.sin(phase) * 0.26;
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
          const mesh = object as { geometry?: { dispose: () => void }; material?: { dispose: () => void } };
          mesh.geometry?.dispose();
          mesh.material?.dispose();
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
        className={`h-full w-full object-cover transition-opacity duration-700 ${state === 'live' ? 'opacity-0' : 'opacity-100'}`}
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
