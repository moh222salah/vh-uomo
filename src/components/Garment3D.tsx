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
 * Without a `stage` prop it shows the finished jacket. With one (0-4) it follows
 * the making: measurement, cloth, cutting, fitting, finishing, easing between
 * them as the page scrolls.
 */

const STAGE_LOOKS = [
  { jacket: 0.16, gap: 0.07, tape: 1, cloth: 0, finish: 0 },
  { jacket: 0.34, gap: 0.07, tape: 0.3, cloth: 1, finish: 0 },
  { jacket: 0.94, gap: 0.08, tape: 0, cloth: 0.12, finish: 0 },
  { jacket: 0.97, gap: 0.008, tape: 0, cloth: 0, finish: 0.55 },
  { jacket: 1, gap: -0.008, tape: 0, cloth: 0, finish: 1 },
];

type Props = {
  posterSrc: string;
  posterSrcSet?: string;
  alt: string;
  className?: string;
  label?: string;
  hint?: string;
  stage?: number;
  showOverlay?: boolean;
};

export default function Garment3D({ posterSrc, posterSrcSet, alt, className = '', label, hint, stage, showOverlay = true }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<number>(typeof stage === 'number' ? stage : 4);
  const [state, setState] = useState<'idle' | 'live' | 'still'>('idle');

  useEffect(() => {
    if (typeof stage === 'number') stageRef.current = stage;
  }, [stage]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let running = false;
    let starting = false;
    let gaveUp = false;
    let built = false;
    let stopTimer: number | undefined;
    let cleanup = () => {};
    let pause = () => {};
    let resume = () => {};

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const start = async () => {
      if (running || starting || gaveUp) return;
      starting = true;
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') ?? probe.getContext('webgl');
        if (!gl) {
          setState('still');
          gaveUp = true;
          return;
        }

        const THREE = await import('three');
        if (cancelled) return;

        const width = host.clientWidth || 360;
        const height = host.clientHeight || 450;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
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
        // Portrait panels frame the cut at 3.2; wider panels back the camera off so
        // the collar and the plinth both stay inside the frame.
        const fitCamera = (w: number, h: number) => {
          const aspect = w / Math.max(h, 1);
          const distance = aspect > 0.9 ? 3.2 + (aspect - 0.9) * 1.1 : 3.2;
          camera.aspect = aspect;
          camera.position.set(0, 0.98, distance);
          camera.lookAt(0, 0.8, 0);
          camera.updateProjectionMatrix();
        };
        fitCamera(width, height);

        // A small studio, painted in-page: dark walls, one bright window and a
        // warm bounce. This is what gives the plaster its shape and the brass its glint.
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

        // Bone plaster for the cut, a shade deeper at the edges, so the garment
        // reads as a sculpted form rather than a costume.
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
          transparent: true,
          opacity: 1,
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
          transparent: true,
          opacity: 1,
        });
        const brass = new THREE.MeshStandardMaterial({ color: 0xb07a3f, roughness: 0.26, metalness: 1, envMapIntensity: 1.5, transparent: true, opacity: 1 });
        const tapeMat = new THREE.MeshStandardMaterial({ color: 0xc0713a, roughness: 0.55, metalness: 0.35, transparent: true, opacity: 0 });
        const clothMat = new THREE.MeshPhysicalMaterial({
          color: 0x9a7c56,
          roughness: 0.85,
          metalness: 0,
          sheen: 0.6,
          sheenRoughness: 0.6,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0,
        });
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

        // two halves, so the cut can open and close
        const rightHalf = new THREE.Mesh(shell({ scale: 1, y0: 0.02, y1: TOP, th0: 0, th1: Math.PI, open: true, rows: 96, cols: 88 }), plaster);
        const leftHalf = new THREE.Mesh(shell({ scale: 1, y0: 0.02, y1: TOP, th0: -Math.PI, th1: 0, open: true, rows: 96, cols: 88 }), plaster);
        garment.add(rightHalf, leftHalf);

        // cloth, draped over the shoulders while the cloth is being chosen
        const drape = new THREE.Mesh(shell({ scale: 1.045, y0: 0.34, y1: 1.42, th0: -Math.PI, th1: Math.PI, open: false, rows: 40, cols: 96 }), clothMat);
        garment.add(drape);

        // the tailor's tape, around chest and waist
        const tapeGroup = new THREE.Group();
        for (const y of [1.02, 0.66]) {
          const ringGeom = new THREE.TorusGeometry(rAt(y) * 1.03, 0.0075, 8, 80);
          ringGeom.scale(1, 0.62, 1);
          const ring = new THREE.Mesh(ringGeom, tapeMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = y;
          tapeGroup.add(ring);
        }
        garment.add(tapeGroup);

        // ---- collar band and a short form neck, closing the top of the cut
        const collarBand = new THREE.Mesh(new THREE.CylinderGeometry(0.107, 0.114, 0.09, 44, 1, true), plasterEdge);
        collarBand.position.y = 1.475;
        garment.add(collarBand);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.079, 0.086, 0.13, 32, 1, true), plaster);
        neck.position.y = 1.52;
        const neckTop = new THREE.Mesh(new THREE.SphereGeometry(0.079, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), plaster);
        neckTop.position.y = 1.585;
        garment.add(neck, neckTop);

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
        const buttons: InstanceType<typeof THREE.Mesh>[] = [];
        for (const y of [0.6, 0.48]) {
          const button = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 20), brass);
          button.rotation.x = Math.PI / 2;
          button.position.set(0, y, 0.172);
          garment.add(button);
          buttons.push(button);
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

        // ---- the making, as five looks eased into each other
        const look = { jacket: 1, gap: 0, tape: 0, cloth: 0, finish: 1 };
        const applyLook = () => {
          plaster.opacity = look.jacket;
          plasterEdge.opacity = look.jacket;
          plaster.depthWrite = look.jacket > 0.8;
          rightHalf.position.x = look.gap;
          leftHalf.position.x = -look.gap;
          tapeMat.opacity = look.tape;
          tapeGroup.visible = look.tape > 0.02;
          clothMat.opacity = look.cloth;
          drape.visible = look.cloth > 0.02;
          brass.opacity = look.finish;
          for (const button of buttons) button.visible = look.finish > 0.03;
          collarBand.visible = look.finish > 0.03;
          collarBand.scale.y = 0.35 + 0.65 * look.finish;
        };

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

        // Quality gate measured on the GPU clock, not the animation clock, so a
        // backgrounded tab or a throttled browser cannot be mistaken for a slow phone.
        const glCtx = renderer.getContext();
        let frames = 0;
        let gpuTotal = 0;
        let gpuCount = 0;
        let last = performance.now();
        let raf = 0;

        const tick = (now: number) => {
          // A hidden tab gets no frames at all: stop scheduling and let the
          // visibilitychange handler pick the loop back up when it returns.
          if (document.hidden) {
            raf = 0;
            return;
          }
          raf = requestAnimationFrame(tick);
          const delta = Math.min(now - last, 100);
          last = now;
          if (!visible) return;

          const target = STAGE_LOOKS[Math.max(0, Math.min(4, stageRef.current))] ?? STAGE_LOOKS[4];
          // Time-based easing, so the change takes the same wall-clock time on a
          // 30fps phone as on a 120fps screen.
          const ease = reduced ? 1 : 1 - Math.exp(-delta / 220);
          if (target) {
            look.jacket += (target.jacket - look.jacket) * ease;
            look.gap += (target.gap - look.gap) * ease;
            look.tape += (target.tape - look.tape) * ease;
            look.cloth += (target.cloth - look.cloth) * ease;
            look.finish += (target.finish - look.finish) * ease;
            applyLook();
          }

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
                gaveUp = true;
                running = false;
                built = false;
                cleanup();
                setState('still');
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
          fitCamera(w, h);
          renderer.setSize(w, h, false);
        };
        const observer = new ResizeObserver(resize);
        observer.observe(host);

        garment.rotation.y = currentY;
        applyLook();
        // Compile every shader before the first drawn frame. Doing it here, while
        // the poster is still showing, keeps the compile out of the frame that the
        // visitor is looking at.
        if (typeof renderer.compileAsync === 'function') {
          try {
            await renderer.compileAsync(scene, camera);
          } catch {
            // An older renderer: the plain first render below still works.
          }
        }
        if (cancelled) return;
        renderer.render(scene, camera);
        setState('live');
        built = true;
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(tick);

        // Leaving the viewport pauses this instance instead of tearing it down, so
        // scrolling back does not pay for the whole scene again.
        pause = () => {
          if (!running) return;
          running = false;
          cancelAnimationFrame(raf);
          raf = 0;
        };
        resume = () => {
          if (running || !built || document.hidden) return;
          running = true;
          last = performance.now();
          raf = requestAnimationFrame(tick);
        };
        const onVisibility = () => {
          if (!document.hidden && running && !raf) {
            last = performance.now();
            raf = requestAnimationFrame(tick);
          }
        };
        document.addEventListener('visibilitychange', onVisibility);

        cleanup = () => {
          cancelAnimationFrame(raf);
          raf = 0;
          running = false;
          built = false;
          pause = () => {};
          resume = () => {};
          document.removeEventListener('visibilitychange', onVisibility);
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
          cleanup = () => {};
        };
      } finally {
        starting = false;
      }
    };

    const stop = () => {
      if (!running) return;
      pause();
    };

    // One live WebGL context per page at a time: the hero and the making both use
    // this component, so whichever leaves the viewport pauses its loop. Its scene
    // is kept, so coming back costs a resume and not a rebuild.
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (stopTimer) window.clearTimeout(stopTimer);
            stopTimer = undefined;
            if (built) resume();
            else start().catch(() => setState('still'));
          } else if (running) {
            if (stopTimer) window.clearTimeout(stopTimer);
            stopTimer = window.setTimeout(stop, 4000);
          }
        }
      },
      { rootMargin: '200px' },
    );
    watcher.observe(host);

    return () => {
      cancelled = true;
      if (stopTimer) window.clearTimeout(stopTimer);
      watcher.disconnect();
      running = false;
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
      {state === 'live' && showOverlay ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
          <p className="text-[9px] uppercase tracking-[0.36em] text-brass">{label ?? 'The cut, in 3D'}</p>
          <p className="text-[10px] text-ink/45">{hint ?? 'Drag to turn'}</p>
        </div>
      ) : null}
    </div>
  );
}
