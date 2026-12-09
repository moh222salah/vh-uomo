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
 * in wool, with shirt, silk tie, lapels, brass buttons and pocket flaps. It is
 * turned with a drag (pointer events, so touch and mouse both work).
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
      renderer.toneMappingExposure = 1.15;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'pan-y';
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 20);
      camera.position.set(0, 1.02, 3.15);
      camera.lookAt(0, 0.86, 0);

      // A small studio environment, painted in-page: dark walls, one bright
      // window. This is what gives the wool its sheen and the brass its glint.
      const envCanvas = document.createElement('canvas');
      envCanvas.width = 128;
      envCanvas.height = 64;
      const ctx = envCanvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 0, 64);
        grad.addColorStop(0, '#3b4048');
        grad.addColorStop(0.5, '#15171b');
        grad.addColorStop(1, '#07070a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 64);
        const window_ = ctx.createRadialGradient(40, 18, 1, 40, 18, 26);
        window_.addColorStop(0, 'rgba(255,247,236,1)');
        window_.addColorStop(1, 'rgba(255,247,236,0)');
        ctx.fillStyle = window_;
        ctx.fillRect(0, 0, 128, 64);
        const warm = ctx.createRadialGradient(104, 40, 1, 104, 40, 22);
        warm.addColorStop(0, 'rgba(192,113,58,0.75)');
        warm.addColorStop(1, 'rgba(192,113,58,0)');
        ctx.fillStyle = warm;
        ctx.fillRect(0, 0, 128, 64);
      }
      const envTexture = new THREE.CanvasTexture(envCanvas);
      envTexture.mapping = THREE.EquirectangularReflectionMapping;
      envTexture.colorSpace = THREE.SRGBColorSpace;
      scene.environment = envTexture;

      const key = new THREE.DirectionalLight(0xfff2e2, 3.4);
      key.position.set(2.1, 3.0, 2.5);
      const fill = new THREE.DirectionalLight(0x93a9c9, 1.15);
      fill.position.set(-2.6, 1.1, 1.7);
      const rim = new THREE.DirectionalLight(0xd08a4a, 2.8);
      rim.position.set(-1.7, 1.9, -2.3);
      const top = new THREE.DirectionalLight(0xffffff, 0.55);
      top.position.set(0, 4, 0.6);
      const ambient = new THREE.HemisphereLight(0x3a3f47, 0x080807, 0.9);
      scene.add(key, fill, rim, top, ambient);

      const garment = new THREE.Group();
      scene.add(garment);

      const wool = new THREE.MeshPhysicalMaterial({
        color: 0x22262e,
        roughness: 0.58,
        metalness: 0,
        sheen: 1,
        sheenRoughness: 0.42,
        sheenColor: new THREE.Color(0x8895ab),
        clearcoat: 0.18,
        clearcoatRoughness: 0.62,
        envMapIntensity: 1.15,
      });
      const woolEdge = new THREE.MeshPhysicalMaterial({
        color: 0x2a2f38,
        roughness: 0.5,
        metalness: 0,
        sheen: 1,
        sheenRoughness: 0.4,
        sheenColor: new THREE.Color(0x94a1b8),
        clearcoat: 0.2,
        clearcoatRoughness: 0.55,
        envMapIntensity: 1.25,
      });
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0xece5d8, roughness: 0.9, metalness: 0 });
      const silk = new THREE.MeshPhysicalMaterial({
        color: 0x6d2a24,
        roughness: 0.3,
        sheen: 1,
        sheenRoughness: 0.25,
        sheenColor: new THREE.Color(0xa0564a),
        clearcoat: 0.35,
        clearcoatRoughness: 0.4,
        envMapIntensity: 1.3,
      });
      const brass = new THREE.MeshStandardMaterial({ color: 0xb07a3f, roughness: 0.28, metalness: 1, envMapIntensity: 1.4 });
      const stone = new THREE.MeshStandardMaterial({ color: 0x241f1b, roughness: 0.92, metalness: 0.05 });
      const form = new THREE.MeshStandardMaterial({ color: 0x4a4038, roughness: 0.95, metalness: 0 });

      // ---- the body of the jacket: a turned profile, front-to-back compressed
      const profile: [number, number][] = [
        [0.0, 0.02],
        [0.29, 0.02],
        [0.298, 0.12],
        [0.286, 0.34],
        [0.268, 0.6],
        [0.282, 0.78],
        [0.315, 0.95],
        [0.322, 1.15],
        [0.3, 1.27],
        [0.24, 1.33],
        [0.155, 1.38],
        [0.105, 1.42],
        [0.1, 1.46],
      ];
      const torso = new THREE.Mesh(
        new THREE.LatheGeometry(
          profile.map(([x, y]) => new THREE.Vector2(x, y)),
          64,
        ),
        wool,
      );
      torso.scale.set(1, 1, 0.62);
      garment.add(torso);

      // shoulder line, built out so the cut reads at a glance
      for (const side of [-1, 1]) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), wool);
        cap.scale.set(0.135, 0.1, 0.14);
        cap.position.set(side * 0.245, 1.275, 0);
        garment.add(cap);
      }

      // ---- sleeves, hanging from the shoulder joint with a cuff at the wrist
      for (const side of [-1, 1]) {
        const arm = new THREE.Group();
        arm.position.set(side * 0.312, 1.24, 0);
        arm.rotation.z = side * 0.06;
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.083, 0.66, 28, 1, true), wool);
        sleeve.position.y = -0.33;
        arm.add(sleeve);
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.055, 28, 1, true), woolEdge);
        cuff.position.y = -0.645;
        arm.add(cuff);
        garment.add(arm);
      }

      // ---- neck of the tailor's form, and the shirt collar inside the jacket
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.088, 0.18, 28), form);
      neck.position.y = 1.53;
      garment.add(neck);
      const collarBand = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.112, 0.075, 40, 1, true), woolEdge);
      collarBand.position.y = 1.455;
      garment.add(collarBand);
      const shirtCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.093, 0.097, 0.06, 32, 1, true), shirtMat);
      shirtCollar.position.y = 1.5;
      garment.add(shirtCollar);

      // ---- shirt front, sitting just proud of the jacket so it shows in the V
      const shirtPanel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.336, 0.336, 0.5, 40, 1, true, -0.62, 1.24),
        shirtMat,
      );
      shirtPanel.scale.set(1, 1, 0.62);
      shirtPanel.position.y = 1.19;
      garment.add(shirtPanel);

      // ---- silk tie: knot, blade, tip
      const tieShape = new THREE.Shape();
      const tiePts: [number, number][] = [
        [0.0, 0.0],
        [0.036, -0.004],
        [0.03, -0.055],
        [0.05, -0.1],
        [0.042, -0.36],
        [0.0, -0.45],
        [-0.042, -0.36],
        [-0.05, -0.1],
        [-0.03, -0.055],
        [-0.036, -0.004],
      ];
      const [tx0, ty0] = tiePts[0] ?? [0, 0];
      tieShape.moveTo(tx0, ty0);
      for (const [x, y] of tiePts.slice(1)) tieShape.lineTo(x, y);
      tieShape.closePath();
      const tie = new THREE.Mesh(
        new THREE.ExtrudeGeometry(tieShape, { depth: 0.016, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }),
        silk,
      );
      tie.position.set(0, 1.42, 0.196);
      garment.add(tie);

      // ---- lapels, laid on the chest and rotated back at the outer edge
      const lapelShape = (sign: number) => {
        const s = new THREE.Shape();
        const pts: [number, number][] = [
          [0.022, 0.0],
          [0.14, -0.055],
          [0.104, -0.145],
          [0.118, -0.165],
          [0.056, -0.4],
          [0.0, -0.375],
        ];
        const [px0, py0] = pts[0] ?? [0, 0];
        s.moveTo(sign * px0, py0);
        for (const [x, y] of pts.slice(1)) s.lineTo(sign * x, y);
        s.closePath();
        return s;
      };
      for (const side of [-1, 1]) {
        const lapel = new THREE.Mesh(
          new THREE.ExtrudeGeometry(lapelShape(side), {
            depth: 0.018,
            bevelEnabled: true,
            bevelSize: 0.005,
            bevelThickness: 0.005,
            bevelSegments: 2,
          }),
          woolEdge,
        );
        lapel.position.set(0, 1.4, 0.19);
        lapel.rotation.y = -side * 0.16;
        garment.add(lapel);
      }

      // ---- brass buttons on the front edge, and the pockets
      for (const y of [0.6, 0.48]) {
        const button = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 20), brass);
        button.rotation.x = Math.PI / 2;
        button.position.set(0, y, 0.169);
        garment.add(button);
      }
      for (const side of [-1, 1]) {
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.028, 0.014), woolEdge);
        flap.position.set(side * 0.15, 0.42, 0.148);
        flap.rotation.y = side * 0.3;
        garment.add(flap);
      }
      const welt = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.012), woolEdge);
      welt.position.set(0.132, 1.0, 0.174);
      welt.rotation.y = 0.28;
      garment.add(welt);

      // ---- plinth, with a brass edge and a soft contact shadow
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 0.08, 56), stone);
      plinth.position.y = -0.04;
      garment.add(plinth);
      const plinthEdge = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.006, 10, 64), brass);
      plinthEdge.rotation.x = Math.PI / 2;
      plinthEdge.position.y = 0.0;
      garment.add(plinthEdge);

      const shadowCanvas = document.createElement('canvas');
      shadowCanvas.width = 128;
      shadowCanvas.height = 128;
      const shadowCtx = shadowCanvas.getContext('2d');
      if (shadowCtx) {
        const g = shadowCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
        g.addColorStop(0, 'rgba(0,0,0,0.55)');
        g.addColorStop(0.6, 'rgba(0,0,0,0.22)');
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
      contact.position.y = -0.082;
      garment.add(contact);

      // ---- turning: drag to take hold of it, a slow sway otherwise
      let userY = -0.18;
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

      let frames = 0;
      let slowFrames = 0;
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
