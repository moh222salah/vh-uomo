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
        // Portrait panels frame the cut at 3.2; wider panels back the camera off so
        // the collar and the plinth both stay inside the frame.
        const fitCamera = (w: number, h: number) => {
          const aspect = w / Math.max(h, 1);
          const distance = aspect > 0.9 ? 3.7 + (aspect - 0.9) * 1.1 : 3.7;
          camera.aspect = aspect;
          camera.position.set(0, 0.95, distance);
          camera.lookAt(0, 0.84, 0);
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
        const rim = new THREE.DirectionalLight(0xe8c88a, 3.4);
        rim.position.set(-1.9, 1.8, -2.2);
        const top = new THREE.DirectionalLight(0xffffff, 0.45);
        top.position.set(0, 4, 0.7);
        const ambient = new THREE.HemisphereLight(0x3d434c, 0x090908, 0.8);
        scene.add(key, fill, rim, top, ambient);

        const garment = new THREE.Group();
        scene.add(garment);

        // ---- materials: midnight wool with a chalk pinstripe, satin facings, white poplin
        const clothCanvas = document.createElement('canvas');
        clothCanvas.width = 512;
        clothCanvas.height = 512;
        const bumpCanvas = document.createElement('canvas');
        bumpCanvas.width = 512;
        bumpCanvas.height = 512;
        const cctx = clothCanvas.getContext('2d');
        const bctx = bumpCanvas.getContext('2d');
        if (cctx && bctx) {
          // Not pure black: a black base flattens every weave detail the light could catch.
          cctx.fillStyle = '#14161f';
          cctx.fillRect(0, 0, 512, 512);
          bctx.fillStyle = '#808080';
          bctx.fillRect(0, 0, 512, 512);
          // herringbone: rows of short diagonal twill ribs that flip direction
          const band = 32;
          for (let row = 0; row < 512 / band; row += 1) {
            const dir = row % 2 === 0 ? 1 : -1;
            for (let x = -band; x < 512 + band; x += 5) {
              const y0 = row * band;
              cctx.strokeStyle = 'rgba(70,72,82,0.55)';
              cctx.lineWidth = 1.6;
              cctx.beginPath();
              cctx.moveTo(x, y0 + (dir > 0 ? band : 0));
              cctx.lineTo(x + band * 0.55 * dir, y0 + (dir > 0 ? 0 : band));
              cctx.stroke();
              bctx.strokeStyle = 'rgba(255,255,255,0.55)';
              bctx.lineWidth = 1.6;
              bctx.beginPath();
              bctx.moveTo(x, y0 + (dir > 0 ? band : 0));
              bctx.lineTo(x + band * 0.55 * dir, y0 + (dir > 0 ? 0 : band));
              bctx.stroke();
            }
          }
          // a second, finer twill pass so the cloth reads at close range, not just at a glance
          for (let y = 0; y < 512; y += 3) {
            const dir = Math.floor(y / 32) % 2 === 0 ? 1 : -1;
            cctx.strokeStyle = 'rgba(96,100,116,0.28)';
            cctx.lineWidth = 0.8;
            cctx.beginPath();
            cctx.moveTo(0, y);
            cctx.lineTo(512, y + 3 * dir);
            cctx.stroke();
            bctx.strokeStyle = 'rgba(255,255,255,0.32)';
            bctx.lineWidth = 0.8;
            bctx.beginPath();
            bctx.moveTo(0, y);
            bctx.lineTo(512, y + 3 * dir);
            bctx.stroke();
          }
          for (let i = 0; i < 26000; i += 1) {
            cctx.fillStyle = `rgba(140,146,166,${0.04 + Math.random() * 0.07})`;
            cctx.fillRect(Math.random() * 512, Math.random() * 512, 1, 1);
          }
        }
        const woolMap = new THREE.CanvasTexture(clothCanvas);
        const woolBump = new THREE.CanvasTexture(bumpCanvas);
        for (const tex of [woolMap, woolBump]) {
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(3, 2);
          tex.anisotropy = 8;
        }
        woolMap.colorSpace = THREE.SRGBColorSpace;
        const woolProps = {
          map: woolMap,
          bumpMap: woolBump,
          // Worsted wool: a deep bump so the twill casts its own micro-shadow, a roughness map so
          // the gloss breaks up across the cloth, and a sheen that catches the rim light.
          bumpScale: 4.6,
          roughness: 0.92,
          roughnessMap: woolBump,
          metalness: 0,
          sheen: 0.95,
          sheenRoughness: 0.32,
          sheenColor: new THREE.Color(0xb9c0d6),
          clearcoat: 0.14,
          clearcoatRoughness: 0.55,
          envMapIntensity: 1.35,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 1,
        };
        const wool = new THREE.MeshPhysicalMaterial(woolProps);
        const trouserMap = woolMap.clone();
        trouserMap.repeat.set(3, 5);
        trouserMap.needsUpdate = true;
        const trouserBump = woolBump.clone();
        trouserBump.repeat.set(3, 5);
        trouserBump.needsUpdate = true;
        const trouser = new THREE.MeshPhysicalMaterial({ ...woolProps, map: trouserMap, bumpMap: trouserBump });
        const satin = new THREE.MeshPhysicalMaterial({
          color: 0x040405,
          roughness: 0.16,
          metalness: 0.12,
          clearcoat: 1,
          clearcoatRoughness: 0.1,
          sheen: 0.6,
          sheenColor: new THREE.Color(0xaeb6cc),
          envMapIntensity: 2.1,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 1,
        });
        const poplin = new THREE.MeshPhysicalMaterial({
          color: 0xf4f1ea,
          roughness: 0.62,
          sheen: 0.8,
          sheenRoughness: 0.5,
          sheenColor: new THREE.Color(0xffffff),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 1,
        });
        const silk = new THREE.MeshPhysicalMaterial({
          color: 0x0b0b0e,
          roughness: 0.26,
          sheen: 1,
          sheenColor: new THREE.Color(0xa6aec6),
          clearcoat: 0.4,
          clearcoatRoughness: 0.3,
          envMapIntensity: 1.4,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 1,
        });
        const leather = new THREE.MeshPhysicalMaterial({
          color: 0x0b0806,
          roughness: 0.22,
          clearcoat: 1,
          clearcoatRoughness: 0.12,
          envMapIntensity: 1.6,
          transparent: true,
          opacity: 1,
        });
        const walnut = new THREE.MeshStandardMaterial({ color: 0x3a2417, roughness: 0.4, metalness: 0.05, envMapIntensity: 1.2 });
        const horn = new THREE.MeshPhysicalMaterial({ color: 0x0a0a0a, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.8 });
        const brass = new THREE.MeshStandardMaterial({ color: 0xd9b97a, roughness: 0.22, metalness: 1, envMapIntensity: 1.6, transparent: true, opacity: 1 });
        const tapeMat = new THREE.MeshStandardMaterial({ color: 0xd9b97a, roughness: 0.5, metalness: 0.4, transparent: true, opacity: 0 });
        const clothMat = new THREE.MeshPhysicalMaterial({
          color: 0x9a7c56,
          roughness: 0.85,
          sheen: 0.6,
          sheenRoughness: 0.6,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0,
        });
        const stone = new THREE.MeshStandardMaterial({ color: 0x120f0d, roughness: 0.35, metalness: 0.3, envMapIntensity: 1.2 });
        const dark = new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.9, side: THREE.DoubleSide });
        const fading = [wool, trouser, satin, poplin, silk, leather];

        // ---- lofting: a stack of superelliptic sections, smoothed with a spline
        type Section = { y: number; w: number; d: number; cx?: number; cz?: number; n?: number };
        const sec = (list: Section[]) => list;
        // Monotone cubic (Fritsch-Carlson) through the sections along y, so uneven
        // spacing can never make the silhouette overshoot into a ridge.
        const pchip = (xs: number[], ys: number[]) => {
          const n = xs.length;
          const h: number[] = [];
          const delta: number[] = [];
          for (let i = 0; i < n - 1; i += 1) {
            h.push((xs[i + 1] as number) - (xs[i] as number));
            delta.push(((ys[i + 1] as number) - (ys[i] as number)) / (h[i] as number));
          }
          const m: number[] = new Array(n).fill(0);
          m[0] = delta[0] as number;
          m[n - 1] = delta[n - 2] as number;
          for (let i = 1; i < n - 1; i += 1) {
            const d0 = delta[i - 1] as number;
            const d1 = delta[i] as number;
            m[i] = d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1);
          }
          return (x: number) => {
            let i = 0;
            while (i < n - 2 && x > (xs[i + 1] as number)) i += 1;
            const hh = h[i] as number;
            const t = Math.min(1, Math.max(0, (x - (xs[i] as number)) / hh));
            const t2 = t * t;
            const t3 = t2 * t;
            return (
              (2 * t3 - 3 * t2 + 1) * (ys[i] as number) +
              (t3 - 2 * t2 + t) * hh * (m[i] as number) +
              (-2 * t3 + 3 * t2) * (ys[i + 1] as number) +
              (t3 - t2) * hh * (m[i + 1] as number)
            );
          };
        };
        const sample = (list: Section[], rows: number) => {
          const sorted = [...list].sort((p, q) => p.y - q.y);
          const ys = sorted.map((v) => v.y);
          const fw = pchip(ys, sorted.map((v) => v.w));
          const fd = pchip(ys, sorted.map((v) => v.d));
          const fn = pchip(ys, sorted.map((v) => v.n ?? 2));
          const fx = pchip(ys, sorted.map((v) => v.cx ?? 0));
          const fz = pchip(ys, sorted.map((v) => v.cz ?? 0));
          const lo = ys[0] as number;
          const hi = ys[ys.length - 1] as number;
          const out: { cx: number; y: number; cz: number; w: number; d: number; n: number }[] = [];
          for (let i = 0; i <= rows; i += 1) {
            const y = lo + ((hi - lo) * i) / rows;
            out.push({ cx: fx(y), y, cz: fz(y), w: fw(y), d: fd(y), n: Math.max(2, fn(y)) });
          }
          return out;
        };
        const ringPoint = (s: { cx: number; y: number; cz: number; w: number; d: number; n: number }, th: number, scale = 1): [number, number, number] => {
          const sn = Math.sin(th);
          const cs = Math.cos(th);
          const e = 2 / s.n;
          return [s.cx + Math.sign(sn) * Math.pow(Math.abs(sn), e) * s.w * scale, s.y, s.cz + Math.sign(cs) * Math.pow(Math.abs(cs), e) * s.d * scale];
        };
        const loft = (
          list: Section[],
          o: { rows: number; cols: number; th0?: (y: number) => number; th1?: (y: number) => number; scale?: number; lift?: number },
        ) => {
          const rowsData = sample(list, o.rows);
          const positions: number[] = [];
          const uvs: number[] = [];
          const indices: number[] = [];
          rowsData.forEach((s, i) => {
            const a = o.th0 ? o.th0(s.y) : -Math.PI;
            const b = o.th1 ? o.th1(s.y) : Math.PI;
            for (let j = 0; j <= o.cols; j += 1) {
              const th = a + ((b - a) * j) / o.cols;
              const p = ringPoint(s, th, (o.scale ?? 1) + (o.lift ?? 0));
              positions.push(p[0], p[1], p[2]);
              uvs.push(j / o.cols, i / o.rows);
            }
          });
          for (let i = 0; i < o.rows; i += 1) {
            for (let j = 0; j < o.cols; j += 1) {
              const a = i * (o.cols + 1) + j;
              const c = a + o.cols + 1;
              indices.push(a, c, a + 1, a + 1, c, c + 1);
            }
          }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
          g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
          g.setIndex(indices);
          g.computeVertexNormals();
          return g;
        };

        // ---- the jacket: two halves, a waist, a chest, a roped shoulder
        const JACKET: Section[] = sec([
          { y: 0.66, w: 0.236, d: 0.146, n: 2.5 },
          { y: 0.8, w: 0.242, d: 0.152, n: 2.5 },
          { y: 0.92, w: 0.234, d: 0.148, n: 2.4 },
          { y: 1.02, w: 0.214, d: 0.14, n: 2.3 },
          { y: 1.1, w: 0.228, d: 0.146, n: 2.3 },
          { y: 1.19, w: 0.258, d: 0.154, n: 2.4 },
          { y: 1.28, w: 0.274, d: 0.15, n: 2.5 },
          { y: 1.36, w: 0.272, d: 0.136, n: 2.6 },
          { y: 1.42, w: 0.238, d: 0.114, n: 2.5 },
          { y: 1.455, w: 0.17, d: 0.098, n: 2.3 },
          { y: 1.48, w: 0.118, d: 0.088, n: 2 },
          { y: 1.5, w: 0.104, d: 0.084, n: 2 },
        ]);
        const Y_BUTTON = 1.0;
        const Y_TOP = 1.5;
        const gapAt = (y: number) => (y <= Y_BUTTON ? 0 : 0.78 * Math.pow(Math.min(1, (y - Y_BUTTON) / (Y_TOP - Y_BUTTON)), 1.45));
        const jacketOpts = { rows: 140, cols: 96 };
        const rightHalf = new THREE.Group();
        const leftHalf = new THREE.Group();
        rightHalf.add(new THREE.Mesh(loft(JACKET, { ...jacketOpts, th0: gapAt, th1: () => Math.PI + 0.04 }), wool));
        leftHalf.add(new THREE.Mesh(loft(JACKET, { ...jacketOpts, th0: () => -Math.PI - 0.04, th1: (y) => -gapAt(y) }), wool));
        garment.add(rightHalf, leftHalf);

        // peak lapels, in satin, rolled along each front edge
        const LAPEL: [number, number][] = [
          [1.0, 0.004],
          [1.08, 0.036],
          [1.18, 0.07],
          [1.27, 0.098],
          [1.32, 0.094],
          [1.39, 0.062],
          [1.46, 0.044],
          [1.5, 0.036],
        ];
        const lapelWidth = (y: number) => {
          for (let i = 1; i < LAPEL.length; i += 1) {
            const a = LAPEL[i - 1] as [number, number];
            const b = LAPEL[i] as [number, number];
            if (y <= b[0]) return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
          }
          return 0.036;
        };
        const lapelGeometry = (side: 1 | -1) => {
          const rows = 70;
          const cols = 6;
          const positions: number[] = [];
          const indices: number[] = [];
          const section = sample(JACKET, 200);
          for (let i = 0; i <= rows; i += 1) {
            const y = Y_BUTTON + ((Y_TOP - 0.012 - Y_BUTTON) * i) / rows;
            const s = section.reduce((best, cur) => (Math.abs(cur.y - y) < Math.abs(best.y - y) ? cur : best));
            const g0 = gapAt(y);
            const dTheta = lapelWidth(y) / Math.max(s.w, 0.05);
            for (let j = 0; j <= cols; j += 1) {
              const th = side * (g0 + (dTheta * j) / cols);
              const p = ringPoint(s, th, 1.014);
              positions.push(p[0], p[1], p[2]);
            }
          }
          for (let i = 0; i < rows; i += 1) {
            for (let j = 0; j < cols; j += 1) {
              const a = i * (cols + 1) + j;
              const c = a + cols + 1;
              indices.push(a, c, a + 1, a + 1, c, c + 1);
            }
          }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
          g.setIndex(indices);
          g.computeVertexNormals();
          return g;
        };
        const lapels = new THREE.Group();
        const rightLapel = new THREE.Mesh(lapelGeometry(1), satin);
        const leftLapel = new THREE.Mesh(lapelGeometry(-1), satin);
        rightHalf.add(rightLapel);
        leftHalf.add(leftLapel);
        garment.add(lapels);

        // collar, standing up at the back of the neck
        const collarRing = new THREE.Mesh(
          loft(
            sec([
              { y: 1.485, w: 0.112, d: 0.1 },
              { y: 1.52, w: 0.1, d: 0.09 },
              { y: 1.545, w: 0.096, d: 0.086 },
            ]),
            { rows: 6, cols: 48, th0: () => 0.9, th1: () => Math.PI * 2 - 0.9 },
          ),
          satin,
        );
        garment.add(collarRing);

        // ---- shirt: torso under the jacket, a collar and a neck
        const SHIRT: Section[] = sec([
          { y: 0.9, w: 0.215, d: 0.132 },
          { y: 1.0, w: 0.192, d: 0.126 },
          { y: 1.18, w: 0.246, d: 0.14 },
          { y: 1.34, w: 0.255, d: 0.122 },
          { y: 1.43, w: 0.185, d: 0.098 },
          { y: 1.49, w: 0.1, d: 0.082 },
        ]);
        const shirt = new THREE.Mesh(loft(SHIRT, { rows: 50, cols: 72 }), poplin);
        // The form is not added to the scene: the protocol bans mannequin-like 3D figures, so the
        // jacket assembles on its own (DECISIONS D-09).
        const collarShirt = new THREE.Mesh(
          loft(
            sec([
              { y: 1.47, w: 0.1, d: 0.086 },
              { y: 1.525, w: 0.088, d: 0.076 },
              { y: 1.56, w: 0.084, d: 0.074 },
            ]),
            { rows: 6, cols: 40 },
          ),
          poplin,
        );
        // collar shirt stays off the scene with the form
        // shirt collar points
        for (const side of [-1, 1]) {
          const point = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.005), poplin);
          point.position.set(side * 0.05, 1.495, 0.088);
          point.rotation.set(0.2, side * -0.45, side * -0.3);
          // collar point stays off the scene with the form
        }

        // the form's neck and its turned walnut cap
        const neckForm = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.072, 0.12, 36), poplin);
        neckForm.position.y = 1.55;
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.066, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), walnut);
        cap.position.y = 1.61;
        const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.067, 0.006, 10, 40), brass);
        capRing.rotation.x = Math.PI / 2;
        capRing.position.y = 1.612;
        // neck and walnut cap stay off the scene with the form

        // ---- tie: a knot, a blade, in wine silk
        const tieBlade = new THREE.Mesh(
          loft(
            sec([
              { y: 1.01, w: 0.05, d: 0.007, cz: 0.146 },
              { y: 1.05, w: 0.046, d: 0.007, cz: 0.148 },
              { y: 1.12, w: 0.034, d: 0.007, cz: 0.158 },
              { y: 1.28, w: 0.026, d: 0.007, cz: 0.158 },
              { y: 1.4, w: 0.024, d: 0.008, cz: 0.12 },
            ]),
            { rows: 30, cols: 12 },
          ),
          silk,
        );
        const knot = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), silk);
        knot.scale.set(0.03, 0.026, 0.024);
        knot.position.set(0, 1.43, 0.112);
        const tie = new THREE.Group();
        tie.add(tieBlade, knot);
        // the tie needs a shirt under it; both stay off the scene

        // ---- sleeves, pitched forward as a relaxed arm hangs, with a shirt cuff
        const sleeveParts: InstanceType<typeof THREE.Object3D>[] = [];
        for (const side of [-1, 1]) {
          const sleeve = new THREE.Mesh(
            loft(
              sec([
                { y: 1.4, w: 0.036, d: 0.05, cx: side * 0.238, cz: 0 },
                { y: 1.375, w: 0.062, d: 0.076, cx: side * 0.25, cz: 0 },
                { y: 1.32, w: 0.074, d: 0.086, cx: side * 0.272, cz: 0.004 },
                { y: 1.16, w: 0.07, d: 0.08, cx: side * 0.3, cz: 0.014 },
                { y: 0.98, w: 0.062, d: 0.07, cx: side * 0.318, cz: 0.034 },
                { y: 0.84, w: 0.056, d: 0.062, cx: side * 0.326, cz: 0.054 },
                { y: 0.74, w: 0.053, d: 0.058, cx: side * 0.33, cz: 0.066 },
              ]),
              { rows: 60, cols: 36 },
            ),
            wool,
          );
          const shoulder = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 20), wool);
          shoulder.scale.set(0.05, 0.022, 0.066);
          shoulder.position.set(side * 0.244, 1.385, 0);
          const cuff = new THREE.Mesh(
            loft(
              sec([
                { y: 0.745, w: 0.048, d: 0.052, cx: side * 0.33, cz: 0.066 },
                { y: 0.7, w: 0.046, d: 0.05, cx: side * 0.332, cz: 0.07 },
                { y: 0.68, w: 0.044, d: 0.048, cx: side * 0.332, cz: 0.07 },
              ]),
              { rows: 4, cols: 28 },
            ),
            poplin,
          );
          const hand = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.004, 24), dark);
          hand.position.set(side * 0.332, 0.678, 0.07);
          const link = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 16), brass);
          link.rotation.z = Math.PI / 2;
          link.position.set(side * (0.332 + 0.048), 0.715, 0.07);
          // the sleeves and cuffs belong to the jacket; the hand is the form's, so it stays off
          garment.add(sleeve, shoulder, cuff, link);
          sleeveParts.push(link);
        }

        // ---- trousers and shoes
        for (const side of [-1, 1]) {
          const leg = new THREE.Mesh(
            loft(
              sec([
                { y: 0.06, w: 0.066, d: 0.085, cx: side * 0.092, cz: 0.025 },
                { y: 0.2, w: 0.07, d: 0.08, cx: side * 0.094 },
                { y: 0.46, w: 0.08, d: 0.092, cx: side * 0.098 },
                { y: 0.62, w: 0.092, d: 0.106, cx: side * 0.102 },
                { y: 0.8, w: 0.108, d: 0.124, cx: side * 0.106 },
                { y: 0.96, w: 0.112, d: 0.128, cx: side * 0.106 },
                { y: 1.02, w: 0.11, d: 0.126, cx: side * 0.104 },
              ]),
              { rows: 70, cols: 40 },
            ),
            trouser,
          );
          const shoe = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 20), leather);
          shoe.scale.set(0.062, 0.045, 0.165);
          shoe.position.set(side * 0.094, 0.045, 0.08);
          const heel = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.03, 0.07), leather);
          heel.position.set(side * 0.094, 0.015, -0.02);
          // legs and shoes stay off the scene with the form
        }

        // ---- chest pocket, a folded white square and the buttons
        const pocketAngle = Math.atan2(0.22 / (0.28 * 0.28), 0.1 / (0.158 * 0.158));
        const pocket = new THREE.Group();
        pocket.position.set(0.215, 1.18, 0.106);
        pocket.rotation.y = pocketAngle;
        const welt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.012, 0.01), satin);
        pocket.add(welt);
        for (const [px, h, tilt] of [
          [-0.025, 0.05, 0.1],
          [0.02, 0.04, -0.12],
        ] as const) {
          const fold = new THREE.Mesh(new THREE.ConeGeometry(0.03, h, 3), poplin);
          fold.position.set(px, 0.022, 0.006);
          fold.rotation.set(0, 0, tilt);
          fold.scale.set(1, 1, 0.22);
          pocket.add(fold);
        }
        garment.add(pocket);

        for (const side of [-1, 1]) {
          const px = side * 0.15;
          const wAt = 0.238;
          const dAt = 0.15;
          const nz = dAt * Math.sqrt(Math.max(0, 1 - Math.pow(px / wAt, 2)));
          const flap = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.034, 0.008), wool);
          flap.position.set(px, 0.84, nz + 0.004);
          flap.rotation.y = Math.atan2(px / (wAt * wAt), nz / (dAt * dAt));
          const slot = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.006, 0.006), satin);
          slot.position.set(px, 0.862, nz + 0.003);
          slot.rotation.y = flap.rotation.y;
          garment.add(flap, slot);
        }
        const tieBar = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.006, 0.01), brass);
        tieBar.position.set(0, 1.16, 0.163);


        const buttons: InstanceType<typeof THREE.Mesh>[] = [];
        for (const y of [1.0, 0.89]) {
          const button = new THREE.Mesh(new THREE.CylinderGeometry(0.0165, 0.0165, 0.01, 28), horn);
          button.rotation.x = Math.PI / 2;
          const z = 0.15 * Math.sqrt(Math.max(0, 1 - Math.pow(0.002 / 0.24, 2))) + 0.004;
          button.position.set(0.018, y, z + 0.006);
          garment.add(button);
          buttons.push(button);
        }

        // ---- the making's props: a tailor's tape and the cloth that is chosen
        const tapeGroup = new THREE.Group();
        for (const [y, w, d] of [
          [1.19, 0.285, 0.162],
          [1.0, 0.242, 0.154],
        ] as const) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.026, 8, 90), tapeMat);
          ring.scale.set(w * 1.03, d * 1.03, 0.3);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = y;
          tapeGroup.add(ring);
        }
        garment.add(tapeGroup);
        const drape = new THREE.Mesh(loft(JACKET, { rows: 40, cols: 80, scale: 1.05 }), clothMat);
        garment.add(drape);

        // ---- a turned platform with a brass edge, and a halo behind the figure
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.54, 0.06, 72), stone);
        plinth.position.y = -0.03;
        const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.007, 10, 90), brass);
        plinthRing.rotation.x = Math.PI / 2;
        plinthRing.position.y = -0.004;
        garment.add(plinth, plinthRing);

        const haloCanvas = document.createElement('canvas');
        haloCanvas.width = 256;
        haloCanvas.height = 256;
        const hctx = haloCanvas.getContext('2d');
        if (hctx) {
          const g = hctx.createRadialGradient(128, 128, 6, 128, 128, 126);
          g.addColorStop(0, 'rgba(217,185,122,0.34)');
          g.addColorStop(0.45, 'rgba(120,150,190,0.12)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          hctx.fillStyle = g;
          hctx.fillRect(0, 0, 256, 256);
        }
        const haloTexture = new THREE.CanvasTexture(haloCanvas);
        const halo = new THREE.Mesh(
          new THREE.PlaneGeometry(3.6, 3.6),
          new THREE.MeshBasicMaterial({ map: haloTexture, transparent: true, depthWrite: false }),
        );
        halo.position.set(0, 0.92, -1.1);
        scene.add(halo);

        // ---- the showroom's life: a falling beam, drifting gold dust, rings of light
        const beamCanvas = document.createElement('canvas');
        beamCanvas.width = 8;
        beamCanvas.height = 128;
        const bcx = beamCanvas.getContext('2d');
        if (bcx) {
          const g = bcx.createLinearGradient(0, 0, 0, 128);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(0.6, 'rgba(255,236,200,0.5)');
          g.addColorStop(1, 'rgba(255,236,200,0.95)');
          bcx.fillStyle = g;
          bcx.fillRect(0, 0, 8, 128);
        }
        const beamTexture = new THREE.CanvasTexture(beamCanvas);
        const beam = new THREE.Mesh(
          new THREE.ConeGeometry(1.0, 3.4, 56, 1, true),
          new THREE.MeshBasicMaterial({
            map: beamTexture,
            color: 0xe8c88a,
            transparent: true,
            opacity: 0.1,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        );
        beam.position.set(0, 1.55, 0);
        scene.add(beam);

        const dustCanvas = document.createElement('canvas');
        dustCanvas.width = 32;
        dustCanvas.height = 32;
        const dcx = dustCanvas.getContext('2d');
        if (dcx) {
          const g = dcx.createRadialGradient(16, 16, 0, 16, 16, 16);
          g.addColorStop(0, 'rgba(255,240,205,1)');
          g.addColorStop(0.35, 'rgba(232,200,138,0.55)');
          g.addColorStop(1, 'rgba(232,200,138,0)');
          dcx.fillStyle = g;
          dcx.fillRect(0, 0, 32, 32);
        }
        const dustTexture = new THREE.CanvasTexture(dustCanvas);
        const DUST = 240;
        const dustPositions = new Float32Array(DUST * 3);
        const dustSeed: { a: number; r: number; y: number; v: number; w: number }[] = [];
        for (let i = 0; i < DUST; i += 1) {
          dustSeed.push({ a: Math.random() * Math.PI * 2, r: 0.3 + Math.random() * 1.15, y: Math.random() * 2.4 - 0.1, v: 0.03 + Math.random() * 0.08, w: (Math.random() - 0.5) * 0.35 });
        }
        const dustGeometry = new THREE.BufferGeometry();
        dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
        const dust = new THREE.Points(
          dustGeometry,
          new THREE.PointsMaterial({
            map: dustTexture,
            size: 0.05,
            transparent: true,
            opacity: 0.9,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            color: 0xf0d6a0,
          }),
        );
        dust.frustumCulled = false;
        scene.add(dust);
        const updateDust = (time: number, delta: number) => {
          for (let i = 0; i < DUST; i += 1) {
            const d = dustSeed[i];
            if (!d) continue;
            d.y += d.v * (delta / 1000);
            if (d.y > 2.3) d.y = -0.1;
            const a = d.a + time * d.w;
            dustPositions[i * 3] = Math.cos(a) * d.r;
            dustPositions[i * 3 + 1] = d.y;
            dustPositions[i * 3 + 2] = Math.sin(a) * d.r * 0.8 - 0.1;
          }
          dustGeometry.attributes.position!.needsUpdate = true;
        };
        updateDust(0, 0);

        // rings of light that leave the platform: on arrival, and at each new stage
        const waves = Array.from({ length: 3 }, () => {
          const mesh = new THREE.Mesh(
            new THREE.RingGeometry(0.5, 0.525, 96),
            new THREE.MeshBasicMaterial({ color: 0xe8c88a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
          );
          mesh.rotation.x = -Math.PI / 2;
          mesh.position.y = 0.004;
          mesh.visible = false;
          scene.add(mesh);
          return { mesh, age: 99 };
        });
        let nextWave = 0;
        const fireWave = () => {
          const w = waves[nextWave % waves.length];
          nextWave += 1;
          if (w) w.age = 0;
        };
        const updateWaves = (delta: number) => {
          for (const w of waves) {
            if (w.age > 1.6) {
              w.mesh.visible = false;
              continue;
            }
            w.age += delta / 1000;
            const k = Math.min(1, w.age / 1.6);
            w.mesh.visible = true;
            w.mesh.scale.setScalar(1 + k * 2.1);
            (w.mesh.material as { opacity: number }).opacity = 0.65 * Math.pow(1 - k, 1.6);
          }
        };

        // a warm light that circles the figure so the satin and the horn keep catching
        const orbit = new THREE.PointLight(0xffe0a8, 5, 4.2, 1.6);
        scene.add(orbit);
        const platformGlow = new THREE.Mesh(
          new THREE.RingGeometry(0.505, 0.535, 96),
          new THREE.MeshBasicMaterial({ color: 0xe8c88a, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
        );
        platformGlow.rotation.x = -Math.PI / 2;
        platformGlow.position.y = 0.006;
        scene.add(platformGlow);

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
        contact.position.y = 0.002;
        garment.add(contact);

        // ---- the making, as five looks eased into each other
        const look = { jacket: 1, gap: 0, tape: 0, cloth: 0, finish: 1 };
        const applyLook = () => {
          for (const material of fading) {
            material.opacity = look.jacket;
            material.depthWrite = look.jacket > 0.8;
          }
          rightHalf.position.x = look.gap;
          leftHalf.position.x = -look.gap;
          tapeMat.opacity = look.tape;
          tapeGroup.visible = look.tape > 0.02;
          clothMat.opacity = look.cloth;
          drape.visible = look.cloth > 0.02;
          brass.opacity = look.finish;
          const finished = look.finish > 0.03;
          for (const button of buttons) button.visible = finished;
          for (const part of sleeveParts) part.visible = finished;
          for (const lapel of [rightLapel, leftLapel]) lapel.visible = finished;
          tie.visible = look.finish > 0.5;
          tieBar.visible = look.finish > 0.5;
          pocket.visible = look.finish > 0.5;
          collarRing.visible = finished;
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

        // pointer parallax: the camera leans a little towards where the pointer is
        let lean = 0;
        let leanTarget = 0;
        let leanY = 0;
        let leanYTarget = 0;
        const onHostMove = (event: PointerEvent) => {
          if (event.pointerType !== 'mouse') return;
          const rect = host.getBoundingClientRect();
          leanTarget = ((event.clientX - rect.left) / rect.width - 0.5) * 0.7;
          leanYTarget = ((event.clientY - rect.top) / rect.height - 0.5) * -0.3;
        };
        const onHostLeave = () => {
          leanTarget = 0;
          leanYTarget = 0;
        };
        host.addEventListener('pointermove', onHostMove);
        host.addEventListener('pointerleave', onHostLeave);

        let intro = reduced ? 1 : 0;
        let clock = 0;
        let lastStage = stageRef.current;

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

          clock += delta / 1000;
          if (!reduced) {
            if (intro < 1) {
              intro = Math.min(1, intro + delta / 2200);
              if (intro === 1) fireWave();
            }
            const e = 1 - Math.pow(1 - intro, 3);
            const back = 1 + 1.4 * Math.pow(intro - 1, 3) + 0.4 * Math.pow(intro - 1, 2);
            garment.scale.setScalar(0.82 + 0.18 * Math.min(1.04, back));
            garment.position.y = (1 - e) * 0.5;
            updateDust(clock, delta);
            updateWaves(delta);
            orbit.position.set(Math.cos(clock * 0.55) * 1.5, 1.05 + Math.sin(clock * 0.8) * 0.35, Math.sin(clock * 0.55) * 1.5 + 0.2);
            platformGlow.scale.setScalar(1 + Math.sin(clock * 1.6) * 0.012);
            (platformGlow.material as { opacity: number }).opacity = 0.32 + Math.sin(clock * 1.6) * 0.12;
            (beam.material as { opacity: number }).opacity = (0.075 + Math.sin(clock * 0.9) * 0.02) * e;
            lean += (leanTarget - lean) * 0.06;
            leanY += (leanYTarget - leanY) * 0.06;
            camera.position.x = lean;
            camera.position.y = 0.95 + leanY;
            camera.lookAt(0, 0.84, 0);
            if (stageRef.current !== lastStage) {
              lastStage = stageRef.current;
              fireWave();
            }
          }
          if (!dragging) {
            userY += velocity;
            velocity *= 0.93;
          }
          phase += delta * 0.00016;
          const sway = reduced ? 0 : Math.sin(phase) * 0.24;
          currentY += (userY + sway - currentY) * 0.08;
          garment.rotation.y = currentY + (reduced ? 0 : (1 - intro) * (1 - intro) * 2.6);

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
          haloTexture.dispose();
          beamTexture.dispose();
          dustTexture.dispose();
          host.removeEventListener('pointermove', onHostMove);
          host.removeEventListener('pointerleave', onHostLeave);
          woolMap.dispose();
          woolBump.dispose();
          trouserMap.dispose();
          trouserBump.dispose();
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
      {state === 'live' ? <span className="garment-scan" aria-hidden /> : null}
      {state === 'live' && showOverlay ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
          <p className="text-[9px] uppercase tracking-[0.36em] text-brass">{label ?? 'The cut, in 3D'}</p>
          <p className="text-[10px] text-ink/45">{hint ?? 'Drag to turn'}</p>
        </div>
      ) : null}
    </div>
  );
}
