import * as THREE from 'three';
import type { Product } from '../data/products';

export const BRAND_SERIF = '"Playfair Display", Georgia, serif';
export const BRAND_SANS = 'Inter, system-ui, sans-serif';

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function tex(c: HTMLCanvasElement, srgb = true, repeat = false) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

/* ---------------- fabric normal maps (shared) ---------------- */

type HeightFn = (x: number, y: number) => number;

function normalFromHeight(size: number, hf: HeightFn, strength: number) {
  const c = canvas(size, size);
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const H = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) H[y * size + x] = hf(x / size, y / size);
  const at = (x: number, y: number) => H[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const nz = 1;
      const l = Math.hypot(dx, dy, nz);
      const i = (y * size + x) * 4;
      img.data[i] = ((-dx / l) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      img.data[i + 2] = ((nz / l) * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return tex(c, false, true);
}

let hash = 1;
const rnd = () => {
  hash = (hash * 16807) % 2147483647;
  return (hash - 1) / 2147483646;
};

const normals: Record<string, THREE.Texture> = {};
export function fabricNormal(kind: 'weave' | 'knit' | 'fleece' | 'pique'): THREE.Texture {
  if (normals[kind]) return normals[kind];
  const TAU = Math.PI * 2;
  let t: THREE.Texture;
  if (kind === 'weave') {
    t = normalFromHeight(128, (x, y) => Math.sin((x + y) * TAU * 16) * 0.5 + Math.sin(x * TAU * 64) * 0.2, 1.5);
  } else if (kind === 'knit') {
    t = normalFromHeight(
      128,
      (x, y) => {
        const col = (x * 16) % 1;
        const row = (y * 24 + Math.abs(col - 0.5)) % 1;
        return Math.abs(Math.sin(col * Math.PI)) * 0.8 + Math.sin(row * TAU) * 0.25;
      },
      2.2,
    );
  } else if (kind === 'pique') {
    t = normalFromHeight(128, (x, y) => Math.sin(x * TAU * 32) * Math.sin(y * TAU * 32), 1.6);
  } else {
    hash = 7;
    const n: number[] = Array.from({ length: 64 * 64 }, rnd);
    t = normalFromHeight(
      128,
      (x, y) => {
        const i = Math.floor(x * 64) + Math.floor(y * 64) * 64;
        return n[i] * 0.6 + Math.sin(y * TAU * 40) * 0.15;
      },
      0.8,
    );
  }
  normals[kind] = t;
  return t;
}

/* ---------------- wood ---------------- */

let woodTex: THREE.Texture | null = null;
export function woodTexture() {
  if (woodTex) return woodTex;
  const c = canvas(256, 64);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#a77445';
  ctx.fillRect(0, 0, 256, 64);
  hash = 3;
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = `rgba(${90 + rnd() * 40},${50 + rnd() * 20},${20},${0.15 + rnd() * 0.2})`;
    ctx.lineWidth = 0.5 + rnd() * 1.5;
    const y = rnd() * 64;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 256; x += 16) ctx.lineTo(x, y + Math.sin(x / 30 + i) * 2);
    ctx.stroke();
  }
  woodTex = tex(c, true, true);
  return woodTex;
}

export function signTexture(): THREE.Texture {
  const W = 1024;
  const H = 360;
  const c = canvas(W, H);
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#d7ad78');
  g.addColorStop(1, '#c4955d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  hash = 11;
  for (let i = 0; i < 70; i++) {
    ctx.strokeStyle = `rgba(120,72,30,${0.05 + rnd() * 0.12})`;
    ctx.lineWidth = 1 + rnd() * 2.5;
    const y = rnd() * H;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += 32) ctx.lineTo(x, y + Math.sin(x / 90 + i) * 4);
    ctx.stroke();
  }
  // nail holes
  ctx.fillStyle = '#5b3a1c';
  for (const x of [70, W - 70]) {
    ctx.beginPath();
    ctx.arc(x, 48, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3c2512';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 34px ${BRAND_SANS}`;
  ctx.letterSpacing = '10px';
  ctx.fillText('CONTEMPORARY', W / 2 + 5, 88);
  ctx.letterSpacing = '0px';
  ctx.font = `italic 700 150px ${BRAND_SERIF}`;
  ctx.fillText('Uzmiya', W / 2, 200);
  ctx.font = `500 26px ${BRAND_SANS}`;
  ctx.letterSpacing = '8px';
  ctx.fillText('PAKISTAN', W / 2 + 4, 300);
  return tex(c);
}

/* ---------------- garment prints ---------------- */

export interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** A canvas mapped to garment world coordinates (x right, y up). */
class Paper {
  ctx: CanvasRenderingContext2D;
  c: HTMLCanvasElement;
  sx: number;
  sy: number;
  constructor(public b: Bounds, size: number) {
    const w = b.maxX - b.minX;
    const h = b.maxY - b.minY;
    const cw = w >= h ? size : Math.round((size * w) / h);
    const ch = h > w ? size : Math.round((size * h) / w);
    this.c = canvas(cw, ch);
    this.ctx = this.c.getContext('2d')!;
    this.sx = cw / w;
    this.sy = ch / h;
  }
  X(x: number) {
    return (x - this.b.minX) * this.sx;
  }
  Y(y: number) {
    return (this.b.maxY - y) * this.sy;
  }
  /** world length to px */
  L(v: number) {
    return v * this.sx;
  }
  fill(color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.c.width, this.c.height);
  }
  speckle(amount: number, light = true) {
    const { ctx, c } = this;
    hash = 5;
    const n = Math.round(c.width * c.height * amount);
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = light ? `rgba(255,255,255,${rnd() * 0.06})` : `rgba(0,0,0,${rnd() * 0.07})`;
      ctx.fillRect(rnd() * c.width, rnd() * c.height, 1.5, 1.5);
    }
  }
  /** soft shading so the panel reads as fabric (darker at hem and sides) */
  shade() {
    const { ctx, c } = this;
    const g = ctx.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0, 'rgba(255,255,255,0.05)');
    g.addColorStop(0.6, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.10)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  hband(y0: number, y1: number, color: string, ribs = 0) {
    const { ctx } = this;
    ctx.fillStyle = color;
    ctx.fillRect(0, this.Y(y0), this.c.width, this.Y(y1) - this.Y(y0));
    if (ribs) {
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 1;
      for (let x = 0; x < this.c.width; x += ribs) {
        ctx.beginPath();
        ctx.moveTo(x, this.Y(y0));
        ctx.lineTo(x, this.Y(y1));
        ctx.stroke();
      }
    }
  }
  text(s: string, x: number, y: number, sizeW: number, font: string, color: string, rot = 0) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(this.X(x), this.Y(y));
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font.replace('{s}', `${Math.round(this.L(sizeW))}px`);
    ctx.fillText(s, 0, 0);
    ctx.restore();
  }
}

function seam(p: Paper, pts: [number, number][], color = 'rgba(0,0,0,0.25)', w = 1.2, dash: number[] = [4, 3]) {
  const { ctx } = p;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.setLineDash(dash);
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(p.X(x), p.Y(y)) : ctx.moveTo(p.X(x), p.Y(y))));
  ctx.stroke();
  ctx.restore();
}

function crescent(p: Paper, x: number, y: number, r: number, color: string) {
  const { ctx } = p;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, p.L(r) * 0.12);
  ctx.setLineDash([2, 1.5]);
  ctx.beginPath();
  ctx.arc(p.X(x), p.Y(y), p.L(r), Math.PI * 0.35, Math.PI * 1.65);
  ctx.arc(p.X(x + r * 0.38), p.Y(y), p.L(r * 0.78), Math.PI * 1.55, Math.PI * 0.45, true);
  ctx.closePath();
  ctx.stroke();
  // star
  const sx = p.X(x + r * 0.95);
  const sy = p.Y(y + r * 0.1);
  const R = p.L(r * 0.32);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? R * 0.45 : R;
    ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function lineArt(p: Paper, x: number, y: number, s: number, color: string) {
  // original single-line drawing: a stem with leaves growing into a bloom
  const { ctx } = p;
  ctx.save();
  ctx.translate(p.X(x), p.Y(y));
  const k = p.L(s);
  ctx.scale(k, k);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.018;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0.05, 0.95);
  ctx.bezierCurveTo(0.0, 0.6, 0.12, 0.35, 0.02, 0.05);
  ctx.bezierCurveTo(0.25, 0.18, 0.32, 0.45, 0.06, 0.52); // leaf right
  ctx.bezierCurveTo(-0.2, 0.42, -0.24, 0.2, -0.02, 0.28); // leaf left
  ctx.bezierCurveTo(0.05, 0.1, 0.0, -0.1, -0.04, -0.2);
  // bloom petals
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.62;
    const px = -0.04 + Math.cos(a) * 0.3;
    const py = -0.32 + Math.sin(a) * 0.3;
    ctx.bezierCurveTo(px - 0.12, py + 0.1, px + 0.12, py - 0.12, -0.04, -0.3);
  }
  ctx.stroke();
  // eye-like circle detail
  ctx.beginPath();
  ctx.arc(-0.04, -0.32, 0.06, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function truckBorder(p: Paper, y: number, h: number) {
  const { ctx } = p;
  const top = p.Y(y + h / 2);
  const bh = p.L(h);
  ctx.fillStyle = '#c8352b';
  ctx.fillRect(0, top, p.c.width, bh * 0.16);
  ctx.fillRect(0, top + bh * 0.84, p.c.width, bh * 0.16);
  const step = bh * 0.9;
  const colors = ['#e3b24a', '#2f9c8f', '#e7e0cf', '#d9562e'];
  let i = 0;
  for (let x = step / 2; x < p.c.width; x += step, i++) {
    const cy = top + bh / 2;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      ctx.ellipse(x + Math.cos(a) * bh * 0.18, cy + Math.sin(a) * bh * 0.18, bh * 0.12, bh * 0.07, a, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.fillStyle = '#1c1c1e';
    ctx.beginPath();
    ctx.arc(x, cy, bh * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors[(i + 2) % colors.length];
    ctx.beginPath();
    ctx.moveTo(x + step / 2, cy - bh * 0.22);
    ctx.lineTo(x + step / 2 + bh * 0.1, cy);
    ctx.lineTo(x + step / 2, cy + bh * 0.22);
    ctx.lineTo(x + step / 2 - bh * 0.1, cy);
    ctx.fill();
  }
}

function medallion(p: Paper, x: number, y: number, r: number) {
  const { ctx } = p;
  const cx = p.X(x);
  const cy = p.Y(y);
  const R = p.L(r);
  const cols = ['#e3b24a', '#c8352b', '#2f9c8f', '#e7e0cf'];
  for (let ring = 3; ring >= 0; ring--) {
    ctx.fillStyle = cols[ring];
    ctx.beginPath();
    const petals = 8 + ring * 4;
    for (let i = 0; i <= petals * 2; i++) {
      const a = (i / (petals * 2)) * Math.PI * 2;
      const rr = R * (0.3 + ring * 0.22) * (i % 2 ? 0.86 : 1);
      ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.fill();
  }
  ctx.fillStyle = '#1c1c1e';
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.14, 0, Math.PI * 2);
  ctx.fill();
}

function paisley(p: Paper, x: number, y: number, s: number, color: string) {
  const { ctx } = p;
  ctx.save();
  ctx.translate(p.X(x), p.Y(y));
  const k = p.L(s);
  ctx.scale(k, k);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 0.06;
  ctx.beginPath();
  ctx.moveTo(0, 0.5);
  ctx.bezierCurveTo(-0.5, 0.3, -0.45, -0.4, 0.05, -0.45);
  ctx.bezierCurveTo(0.45, -0.45, 0.4, 0.05, 0.1, 0.05);
  ctx.bezierCurveTo(-0.1, 0.05, -0.05, 0.3, 0, 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.05, -0.15, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export type Face = 'front' | 'back';

/** Paint the body panel of a garment. */
export function bodyTexture(p: Product, b: Bounds, face: Face, size = 512): THREE.Texture {
  const pp = new Paper(b, size);
  const { ctx } = pp;
  const top = b.maxY;
  const isKnit = p.type === 'knit' || p.type === 'knitpolo';
  const isBottom = p.type === 'trousers' || p.type === 'sweatpants';
  pp.fill(p.color);
  if (isKnit || p.type === 'sweatpants') pp.speckle(0.25, true);
  pp.speckle(0.12, false);

  if (p.print === 'pinstripe') {
    ctx.strokeStyle = p.accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    for (let x = b.minX; x < b.maxX; x += 0.045) {
      ctx.beginPath();
      ctx.moveTo(pp.X(x), 0);
      ctx.lineTo(pp.X(x), pp.c.height);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  if (isBottom) {
    // waistband
    const wbH = p.type === 'sweatpants' ? 0.1 : 0.07;
    pp.hband(top, top - wbH, shadeColor(p.color, -0.06), p.type === 'sweatpants' ? 5 : 0);
    seam(pp, [[b.minX, top - wbH], [b.maxX, top - wbH]]);
    if (p.type === 'trousers') {
      // belt loops, fly, pleats and pressed creases
      for (const x of [-0.3, -0.12, 0.12, 0.3]) {
        ctx.fillStyle = shadeColor(p.color, -0.12);
        ctx.fillRect(pp.X(x) - 3, pp.Y(top), 6, pp.L(0.08));
      }
      if (face === 'front') {
        seam(pp, [[0.02, top - wbH], [0.02, top - 0.32], [-0.02, top - 0.38]], 'rgba(0,0,0,0.35)', 1.5, []);
        for (const s of [-1, 1]) {
          seam(pp, [[s * 0.2, top - wbH], [s * 0.2, b.minY]], 'rgba(255,255,255,0.10)', 2, []);
          seam(pp, [[s * 0.21, top - wbH], [s * 0.21, b.minY]], 'rgba(0,0,0,0.18)', 1.2, []);
          seam(pp, [[s * 0.3, top - wbH], [s * 0.36, top - 0.22]], 'rgba(0,0,0,0.3)', 1.4, []);
        }
      } else {
        for (const s of [-1, 1]) {
          ctx.strokeStyle = 'rgba(0,0,0,0.3)';
          ctx.strokeRect(pp.X(s * 0.2) - pp.L(0.07), pp.Y(top - 0.16), pp.L(0.14), 3);
        }
      }
    } else {
      // cuffs
      pp.hband(b.minY + 0.1, b.minY, shadeColor(p.color, -0.08), 5);
      if (face === 'front') pp.text('UZMIYA', 0.22, top - 0.25, 0.035, `600 {s} ${BRAND_SANS}`, shadeColor(p.color, -0.25));
    }
    pp.shade();
    return tex(pp.c);
  }

  // ---- tops ----
  if (isKnit || p.type === 'polo' || p.type === 'jersey') {
    pp.hband(b.minY + (isKnit ? 0.09 : 0.03), b.minY, shadeColor(p.color, -0.06), isKnit ? 4 : 0);
  }
  if (p.type === 'knit' && face === 'front') {
    // crew neck rib drawn on the neckline
  }
  const chestY = top - 0.42;

  if (p.type === 'jersey') {
    // piping from shoulder to hem
    for (const s of [-1, 1]) {
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = pp.L(0.012);
      ctx.beginPath();
      ctx.moveTo(pp.X(s * 0.3), pp.Y(top - 0.02));
      ctx.quadraticCurveTo(pp.X(s * 0.36), pp.Y(top - 0.6), pp.X(s * 0.3), pp.Y(b.minY));
      ctx.stroke();
    }
    if (face === 'front') {
      // V-neck trim
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = pp.L(0.05);
      ctx.beginPath();
      ctx.moveTo(pp.X(-0.12), pp.Y(top + 0.01));
      ctx.lineTo(pp.X(0), pp.Y(top - 0.2));
      ctx.lineTo(pp.X(0.12), pp.Y(top + 0.01));
      ctx.stroke();
      ctx.strokeStyle = p.color;
      ctx.lineWidth = pp.L(0.012);
      ctx.stroke();
    }
  }

  if (p.print === 'stripes') {
    const y0 = p.type === 'knit' ? chestY : chestY - 0.06;
    pp.hband(y0 + 0.03, y0, p.accent);
    pp.hband(y0 - 0.05, y0 - 0.08, p.accent);
  }

  if (face === 'front') {
    switch (p.print) {
      case 'wordmark':
        pp.text('UZMIYA', -0.2, chestY + 0.06, 0.05, `700 {s} ${BRAND_SANS}`, p.accent);
        if (p.type === 'jersey') pp.text('LAHORE · KARACHI', -0.2, chestY + 0.0, 0.022, `600 {s} ${BRAND_SANS}`, p.accent);
        break;
      case 'script':
        pp.text('Uzmiya', 0, chestY - 0.08, 0.2, `italic 800 {s} ${BRAND_SERIF}`, p.accent, -0.12);
        pp.text('EST. PK', 0.24, chestY + 0.2, 0.03, `700 {s} ${BRAND_SANS}`, p.accent);
        break;
      case 'lineart':
        lineArt(pp, -0.22, chestY - 0.2, 0.55, p.accent);
        break;
      case 'truckart':
        truckBorder(pp, b.minY + 0.12, 0.13);
        medallion(pp, -0.2, chestY + 0.02, 0.09);
        break;
      case 'crescent':
        crescent(pp, -0.22, chestY + 0.08, 0.05, p.accent);
        break;
      case 'number':
        pp.text('UZMIYA', 0, chestY + 0.06, 0.06, `800 {s} ${BRAND_SANS}`, p.accent);
        pp.text('92', 0, chestY - 0.16, 0.2, `800 {s} ${BRAND_SANS}`, p.accent);
        crescent(pp, 0.22, chestY + 0.22, 0.035, p.accent);
        break;
      case 'paisley':
        paisley(pp, -0.2, chestY + 0.03, 0.11, p.accent);
        break;
      default:
        break;
    }
  } else {
    // back face
    switch (p.print) {
      case 'lineart':
        lineArt(pp, 0, chestY - 0.25, 0.85, p.accent);
        break;
      case 'truckart':
        truckBorder(pp, b.minY + 0.12, 0.13);
        medallion(pp, 0, chestY - 0.05, 0.22);
        break;
      case 'number':
        pp.text('UZMIYA', 0, chestY + 0.15, 0.08, `800 {s} ${BRAND_SANS}`, p.accent);
        pp.text('92', 0, chestY - 0.18, 0.4, `800 {s} ${BRAND_SANS}`, p.accent);
        break;
      case 'script':
        pp.text('UZMIYA', 0, top - 0.12, 0.035, `700 {s} ${BRAND_SANS}`, p.accent);
        break;
      default:
        break;
    }
    // yoke seam
    seam(pp, [[b.minX, top - 0.18], [b.maxX, top - 0.18]], 'rgba(0,0,0,0.15)');
  }
  // side hem seam
  seam(pp, [[b.minX, b.minY + 0.025], [b.maxX, b.minY + 0.025]], 'rgba(0,0,0,0.2)');
  pp.shade();
  return tex(pp.c);
}

export function sleeveTexture(p: Product, long: boolean): THREE.Texture {
  const c = canvas(128, 256);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = p.color;
  ctx.fillRect(0, 0, 128, 256);
  const knit = p.type === 'knit' || p.type === 'knitpolo';
  const cuffColor = shadeColor(p.color, -0.07);
  if (knit || p.type === 'polo') {
    const h = knit ? 40 : 18;
    ctx.fillStyle = cuffColor;
    ctx.fillRect(0, 256 - h, 128, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    for (let x = 0; x < 128; x += 4) {
      ctx.beginPath();
      ctx.moveTo(x, 256 - h);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
  } else if (p.type === 'jersey') {
    ctx.fillStyle = p.accent;
    ctx.fillRect(0, 256 - 30, 128, 9);
    ctx.fillRect(0, 256 - 16, 128, 9);
  } else if (long) {
    ctx.fillStyle = cuffColor;
    ctx.fillRect(0, 256 - 34, 128, 34);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 256 - 34, 128, 1.5);
  } else {
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(0, 248);
    ctx.lineTo(128, 248);
    ctx.stroke();
  }
  if (p.print === 'pinstripe') {
    ctx.strokeStyle = p.accent;
    for (let x = 0; x < 128; x += 8) ctx.strokeRect(x, 0, 0.5, 256);
  }
  if (p.print === 'truckart') {
    ctx.fillStyle = '#e3b24a';
    ctx.fillRect(0, 256 - 14, 128, 6);
  }
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, 'rgba(0,0,0,0.12)');
  g.addColorStop(0.3, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);
  return tex(c);
}

export function shadeColor(hex: string, amt: number): string {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + amt)));
  return '#' + c.getHexString();
}

/** soft radial blob used as the floor shadow under each garment */
let blob: THREE.Texture | null = null;
export function blobShadow() {
  if (blob) return blob;
  const c = canvas(128, 128);
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(60,55,50,0.55)');
  g.addColorStop(0.45, 'rgba(60,55,50,0.25)');
  g.addColorStop(1, 'rgba(60,55,50,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  blob = tex(c);
  return blob;
}
