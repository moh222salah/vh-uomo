'use client';

import { useEffect, useRef } from 'react';

/**
 * Turns the tuxedo of the hero render itself. The jacket is cut out of the picture, the wall
 * behind it is filled in, and the cutout swings on its stand as a curved surface.
 *
 * It sways on its own, and the visitor can take hold of it with a mouse or a finger and turn it
 * by hand; it keeps its momentum, then drifts back to the sway after a pause. The source is a
 * single picture, so it turns about 50 degrees each way, not a full circle.
 */
const BOX = { x: 590, y: 240, w: 166, h: 250 };
const AXIS = 672;
const MID = 365;
const HALF = 70;
const DEPTH = 30;
const FOCAL = 700;
const SCALE = 3;
/** BOX and OUTLINE are measured on the 1344px render; a smaller file is sampled in proportion. */
const MEASURED_WIDTH = 1344;
const OUTLINE: [number, number][] = [[667, 254], [671, 252], [676, 254], [677, 259], [675, 264], [674, 271], [676, 275], [684, 277], [686, 281], [687, 287], [689, 290], [695, 295], [708, 303], [720, 306], [728, 309], [732, 316], [735, 328], [737, 349], [738, 367], [739, 390], [740, 413], [740, 435], [740, 452], [737, 457], [736, 462], [728, 463], [720, 461], [719, 455], [717, 444], [716, 431], [714, 449], [712, 465], [709, 472], [701, 475], [693, 474], [689, 470], [685, 459], [659, 459], [655, 470], [647, 475], [638, 475], [626, 472], [623, 468], [623, 458], [626, 431], [623, 449], [624, 461], [616, 463], [608, 463], [604, 455], [604, 444], [606, 424], [606, 401], [607, 376], [608, 353], [612, 330], [615, 314], [618, 309], [628, 305], [640, 301], [654, 292], [657, 287], [658, 281], [659, 277], [668, 275], [669, 271], [668, 264], [667, 259]];

function layer() {
  const canvas = document.createElement('canvas');
  canvas.width = BOX.w * SCALE;
  canvas.height = BOX.h * SCALE;
  return canvas.getContext('2d', { willReadFrequently: true })!;
}

/** Draws the jacket's box from whichever size of the render the page already downloaded. */
function drawBox(ctx: CanvasRenderingContext2D, image: HTMLImageElement) {
  const k = image.naturalWidth / MEASURED_WIDTH;
  ctx.drawImage(image, BOX.x * k, BOX.y * k, BOX.w * k, BOX.h * k, 0, 0, ctx.canvas.width, ctx.canvas.height);
}

function outline(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  OUTLINE.forEach(([x, y]) => ctx.lineTo((x - BOX.x) * SCALE, (y - BOX.y) * SCALE));
  ctx.closePath();
}

function cutout(image: HTMLImageElement) {
  const ctx = layer();
  outline(ctx);
  ctx.clip();
  drawBox(ctx, image);
  return ctx.canvas;
}

/** The wall behind the jacket: each row is blended between the pixels on either side of it. */
function backWall(image: HTMLImageElement) {
  const { width, height } = layer().canvas;
  const mask = layer();
  outline(mask);
  mask.fill();
  mask.lineWidth = 3 * SCALE;
  mask.stroke();
  const alpha = mask.getImageData(0, 0, width, height).data;
  const ctx = layer();
  drawBox(ctx, image);
  const picture = ctx.getImageData(0, 0, width, height);
  const source = picture.data;

  const rows = Array.from({ length: height }, (_, y) => {
    let first = -1;
    let last = -1;
    for (let x = 0; x < width; x++) {
      if (alpha[(y * width + x) * 4 + 3]! > 0) {
        if (first < 0) first = x;
        last = x;
      }
    }
    if (first < 0) return null;
    const sample = (from: number) =>
      [0, 1, 2].map((channel) => {
        let sum = 0;
        for (let x = from; x < from + 24; x++) sum += source[(y * width + Math.min(width - 1, Math.max(0, x))) * 4 + channel]!;
        return sum / 24;
      });
    return { first, last, left: sample(first - 24), right: sample(last + 1) };
  });

  const output = ctx.createImageData(width, height);
  rows.forEach((row, y) => {
    if (!row) return;
    const near = rows.slice(Math.max(0, y - 18), y + 19).filter((other) => other !== null);
    for (let x = row.first; x <= row.last; x++) {
      const at = (y * width + x) * 4;
      if (!alpha[at + 3]) continue;
      const t = (x - row.first) / Math.max(1, row.last - row.first);
      for (let c = 0; c < 3; c++) {
        output.data[at + c] = near.reduce((sum, other) => sum + other.left[c]! * (1 - t) + other.right[c]! * t, 0) / near.length;
      }
      output.data[at + 3] = alpha[at + 3]!;
    }
  });
  ctx.putImageData(output, 0, 0);
  return ctx.canvas;
}

function project(x: number, angle: number): [number, number] {
  const z = DEPTH * Math.max(0, 1 - (x / HALF) ** 2);
  const scale = FOCAL / (FOCAL + x * Math.sin(angle));
  return [(x * Math.cos(angle) + z * Math.sin(angle)) * scale, scale];
}

const tint = (amount: number) => (amount > 0 ? `rgba(255, 222, 165, ${amount * 0.22})` : `rgba(0, 0, 0, ${-amount * 0.6})`);

const AUTO = 0.5;
const LIMIT = 0.85;
const PER_PIXEL = 1 / 240;
const IDLE_MS = 2200;
const HINT = { en: 'Drag to turn', ar: 'اسحب للتدوير' };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export default function HeroSuit({ locale }: { locale: 'en' | 'ar' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hintRef = useRef<HTMLSpanElement>(null);
  const motion = useRef({ angle: 0, velocity: 0, phase: 0, dragging: false, lastX: 0, releasedAt: 0, auto: true, reduced: false, visible: true });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const m = motion.current;
    m.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observer = new IntersectionObserver(([entry]) => {
      m.visible = !!entry?.isIntersecting;
    });
    observer.observe(canvas);

    const image = new Image();
    let frame = 0;
    image.onload = () => {
      const suit = cutout(image);
      const wall = backWall(image);
      const turned = layer();
      const { width, height } = turned.canvas;
      canvas.width = width;
      canvas.height = height;

      const render = (angle: number) => {
        turned.globalCompositeOperation = 'source-over';
        turned.clearRect(0, 0, width, height);
        for (let column = 0; column < width; column++) {
          const [from, scale] = project(column / SCALE + BOX.x - AXIS, angle);
          const [to] = project((column + 1) / SCALE + BOX.x - AXIS, angle);
          turned.drawImage(suit, column, 0, 1, height, (AXIS - BOX.x + from) * SCALE, (MID - BOX.y) * SCALE * (1 - scale), (to - from) * SCALE + 0.6, height * scale);
        }
        const light = turned.createLinearGradient(0, 0, width, 0);
        light.addColorStop(0, tint(angle));
        light.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
        light.addColorStop(1, tint(-angle));
        turned.globalCompositeOperation = 'source-atop';
        turned.fillStyle = light;
        turned.fillRect(0, 0, width, height);
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(wall, 0, 0);
        ctx.drawImage(turned.canvas, 0, 0);
      };

      let last = performance.now();
      let drawn = Number.NaN;
      const step = (time: number) => {
        const dt = Math.min(50, time - last);
        last = time;
        const k = dt / 16.7;
        if (!m.dragging) {
          if (time - m.releasedAt > IDLE_MS) {
            if (!m.auto) {
              m.auto = true;
              m.phase = Math.asin(clamp(m.angle / AUTO, -1, 1));
              m.velocity = 0;
            }
            if (!m.reduced) m.phase += (dt / 9000) * Math.PI * 2;
            const target = m.reduced ? 0 : Math.sin(m.phase) * AUTO;
            m.angle += (target - m.angle) * (1 - Math.exp(-dt / 320));
          } else {
            m.angle += m.velocity * k;
            m.velocity *= Math.pow(0.92, k);
          }
          const over = Math.abs(m.angle) - LIMIT;
          if (over > 0) {
            m.angle -= Math.sign(m.angle) * over * (1 - Math.exp(-dt / 120));
            m.velocity *= 0.7;
          }
        }
        // `drawn` starts as NaN, so compare this way round: the first frame must be painted.
        if (m.visible && !(Math.abs(m.angle - drawn) <= 0.0004)) {
          render(m.angle);
          drawn = m.angle;
        }
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    // Wait for the still picture, then reuse its file: no second download, and the cutout
    // work never competes with the first paint.
    const still = canvas.parentElement?.querySelector('img');
    const start = () => {
      image.src = still!.currentSrc || still!.src;
    };
    if (still?.complete) start();
    else still?.addEventListener('load', start, { once: true });

    return () => {
      image.onload = null;
      still?.removeEventListener('load', start);
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  const down = (event: React.PointerEvent<HTMLDivElement>) => {
    const m = motion.current;
    event.currentTarget.setPointerCapture(event.pointerId);
    m.dragging = true;
    m.auto = false;
    m.velocity = 0;
    m.lastX = event.clientX;
    hintRef.current?.setAttribute('data-gone', '');
  };
  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const m = motion.current;
    if (!m.dragging) return;
    const dx = event.clientX - m.lastX;
    m.lastX = event.clientX;
    const over = Math.max(0, Math.abs(m.angle) - LIMIT * 0.6) / (LIMIT * 0.6);
    const delta = dx * PER_PIXEL * (1 / (1 + over * 3));
    m.angle = clamp(m.angle + delta, -LIMIT * 1.25, LIMIT * 1.25);
    m.velocity = delta * 0.6 + m.velocity * 0.4;
  };
  const up = () => {
    const m = motion.current;
    if (!m.dragging) return;
    m.dragging = false;
    m.releasedAt = performance.now();
  };

  return (
    <>
      <canvas ref={canvasRef} className="maison-hero-suit" />
      <div className="maison-hero-drag" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <span ref={hintRef} className="maison-hero-hint">
          <i aria-hidden />
          {HINT[locale]}
        </span>
      </div>
    </>
  );
}
