'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * The house cut, rendered in real WebGL.
 *
 * three.js is imported dynamically so it never blocks first paint, the canvas is
 * only built when the panel is on screen, and a device that cannot hold the frame
 * rate keeps the still photograph instead. Under prefers-reduced-motion the model
 * is shown but does not rotate on its own.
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
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      const rendererName = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
      if (/swiftshader|software|llvmpipe/i.test(rendererName)) {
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
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 20);
      camera.position.set(0, 1.16, 3.35);
      camera.lookAt(0, 1.0, 0);

      const envCanvas = document.createElement('canvas');
      envCanvas.width = 64;
      envCanvas.height = 128;
      const ctx = envCanvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 0, 128);
        grad.addColorStop(0, '#2a2f39');
        grad.addColorStop(0.45, '#121316');
        grad.addColorStop(1, '#050505');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 128);
        const glow = ctx.createRadialGradient(46, 34, 2, 46, 34, 30);
        glow.addColorStop(0, 'rgba(255,236,214,0.95)');
        glow.addColorStop(1, 'rgba(255,236,214,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, 64, 128);
      }
      const envTexture = new THREE.CanvasTexture(envCanvas);
      envTexture.mapping = THREE.EquirectangularReflectionMapping;
      envTexture.colorSpace = THREE.SRGBColorSpace;
      scene.environment = envTexture;

      const key = new THREE.DirectionalLight(0xfff1df, 3.1);
      key.position.set(2.4, 3.2, 2.6);
      const fill = new THREE.DirectionalLight(0x8fa6c4, 0.85);
      fill.position.set(-3, 1.4, 1.8);
      const rim = new THREE.DirectionalLight(0xc0713a, 2.2);
      rim.position.set(-1.8, 1.6, -2.6);
      const ambient = new THREE.HemisphereLight(0x2b2f38, 0x050505, 0.55);
      scene.add(key, fill, rim, ambient);

      const garment = new THREE.Group();
      scene.add(garment);

      const wool = new THREE.MeshPhysicalMaterial({
        color: 0x14141a,
        roughness: 0.62,
        metalness: 0,
        sheen: 0.9,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color(0x4a5160),
        clearcoat: 0.16,
        clearcoatRoughness: 0.75,
        envMapIntensity: 0.9,
      });
      const shirt = new THREE.MeshStandardMaterial({ color: 0xe8e2d6, roughness: 0.88, metalness: 0 });
      const silk = new THREE.MeshPhysicalMaterial({ color: 0x0c0c10, roughness: 0.34, sheen: 1, sheenColor: new THREE.Color(0x6c5a4a), envMapIntensity: 1.2 });
      const brass = new THREE.MeshStandardMaterial({ color: 0xb07a3f, roughness: 0.32, metalness: 1 });
      const plinthMat = new THREE.MeshStandardMaterial({ color: 0x0f0f11, roughness: 0.85, metalness: 0.1 });

      const profile = [
        [0.0, 0.0],
        [0.34, 0.0],
        [0.352, 0.12],
        [0.33, 0.38],
        [0.318, 0.62],
        [0.336, 0.86],
        [0.3, 1.02],
        [0.235, 1.13],
        [0.15, 1.19],
        [0.1, 1.21],
        [0.0, 1.21],
      ].map(([x, y]) => new THREE.Vector2(x, y));
      const torso = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), wool);
      torso.scale.set(1, 1, 0.62);
      torso.position.y = 0.34;
      garment.add(torso);

      const shirtPanel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.62, 24, 1, true, -0.5, 1.0), shirt);
      shirtPanel.scale.set(1, 1, 0.62);
      shirtPanel.position.set(0, 1.0, 0.01);
      garment.add(shirtPanel);

      const tieShape = new THREE.Shape();
      tieShape.moveTo(0, 0);
      tieShape.lineTo(0.028, -0.03);
      tieShape.lineTo(0.036, -0.36);
      tieShape.lineTo(0, -0.4);
      tieShape.lineTo(-0.036, -0.36);
      tieShape.lineTo(-0.028, -0.03);
      tieShape.lineTo(0, 0);
      const tie = new THREE.Mesh(new THREE.ExtrudeGeometry(tieShape, { depth: 0.012, bevelEnabled: false }), silk);
      tie.position.set(0, 1.13, 0.132);
      garment.add(tie);

      const lapelShape = new THREE.Shape();
      lapelShape.moveTo(0, 0);
      lapelShape.lineTo(0.13, -0.02);
      lapelShape.lineTo(0.085, -0.34);
      lapelShape.lineTo(0.0, -0.26);
      lapelShape.lineTo(0, 0);
      for (const side of [-1, 1]) {
        const lapel = new THREE.Mesh(
          new THREE.ExtrudeGeometry(lapelShape, { depth: 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }),
          wool,
        );
        lapel.position.set(side * 0.035, 1.16, 0.125);
        lapel.rotation.z = side * 0.16;
        lapel.scale.x = side;
        garment.add(lapel);
      }

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.026, 12, 40, Math.PI * 1.15), wool);
      collar.rotation.x = Math.PI / 2;
      collar.rotation.z = Math.PI * 0.42;
      collar.position.set(0, 1.2, 0);
      collar.scale.set(1, 0.7, 1);
      garment.add(collar);

      for (const side of [-1, 1]) {
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.108, 0.72, 24, 1, true), wool);
        sleeve.position.set(side * 0.31, 0.82, 0);
        sleeve.rotation.z = side * 0.13;
        garment.add(sleeve);
        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 24), wool);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.set(side * 0.35, 0.47, 0);
        garment.add(cuff);
      }

      for (const y of [0.78, 0.68]) {
        const button = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.008, 18), brass);
        button.rotation.x = Math.PI / 2;
        button.position.set(0.0, y, 0.222);
        garment.add(button);
      }

      for (const side of [-1, 1]) {
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.012), wool);
        flap.position.set(side * 0.17, 0.56, 0.198);
        flap.rotation.y = side * 0.12;
        garment.add(flap);
      }

      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.06, 48), plinthMat);
      plinth.position.y = 0.31;
      garment.add(plinth);

      garment.position.y = 0.18;

      let targetY = -0.35;
      let currentY = targetY;
      let dragging = false;
      let lastX = 0;
      let velocity = 0;
      const canvas = renderer.domElement;
      canvas.style.cursor = 'grab';
      canvas.style.touchAction = 'pan-y';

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
        targetY += dx * 0.008;
        velocity = dx * 0.008;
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

      let frames = 0;
      let slowFrames = 0;
      let last = performance.now();
      let raf = 0;

      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        const delta = now - last;
        last = now;
        if (!visible) return;

        if (!dragging) {
          if (!reduced) targetY += 0.0022;
          targetY += velocity;
          velocity *= 0.94;
        }
        currentY += (targetY - currentY) * 0.09;
        garment.rotation.y = currentY;

        renderer.render(scene, camera);

        frames += 1;
        if (frames > 20 && frames < 60) {
          if (delta > 34) slowFrames += 1;
          if (frames === 59 && slowFrames > 12) {
            pixelRatio = 1;
            renderer.setPixelRatio(pixelRatio);
            renderer.setSize(width, height, false);
          }
        }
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
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
          <p className="text-[9px] uppercase tracking-[0.36em] text-brass">{label ?? 'The cut, in 3D'}</p>
          <p className="mt-1 text-[10px] text-ink/45">{hint ?? 'Drag to turn'}</p>
        </div>
      ) : null}
    </div>
  );
}
