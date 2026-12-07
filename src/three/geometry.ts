import * as THREE from 'three';

export type P2 = [number, number];

function pointInPoly(x: number, y: number, poly: P2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi) inside = !inside;
  }
  return inside;
}

/** Closest point on the polygon outline and the distance to it. */
function closest(x: number, y: number, poly: P2[]): [number, number, number] {
  let best = Infinity;
  let bx = x;
  let by = y;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[j];
    const [cx, cy] = poly[i];
    const dx = cx - ax;
    const dy = cy - ay;
    const l2 = dx * dx + dy * dy || 1e-12;
    let t = ((x - ax) * dx + (y - ay) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    const px = ax + dx * t;
    const py = ay + dy * t;
    const d = (x - px) * (x - px) + (y - py) * (y - py);
    if (d < best) {
      best = d;
      bx = px;
      by = py;
    }
  }
  return [bx, by, Math.sqrt(best)];
}

export interface InflateOptions {
  /** grid resolution in world units */
  res: number;
  /** maximum half-thickness */
  depth: number;
  /** distance from the outline over which the rounded edge forms */
  edge: number;
  /** extra displacement (folds), applied to both faces */
  wrinkle?: (x: number, y: number) => number;
  /** bend the panel around the body: z -= bend * x^2 */
  bend?: number;
  /** puff profile exponent (lower = fuller) */
  profile?: number;
}

/**
 * Turn a 2D outline into a soft, pillow-like closed mesh (front + back face).
 * This gives garments a cloth-like volume with rounded seams instead of the
 * hard edges of an extrusion. Group 0 is the front face, group 1 the back face.
 */
export function inflate(poly: P2[], o: InflateOptions): THREE.BufferGeometry {
  const { res, depth, edge } = o;
  const bend = o.bend ?? 0;
  const wrinkle = o.wrinkle;
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const [x, y] of poly) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const x0 = minX - res;
  const y0 = minY - res;
  const nx = Math.ceil((maxX - minX) / res) + 3;
  const ny = Math.ceil((maxY - minY) / res) + 3;
  const inside = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) inside[j * nx + i] = pointInPoly(x0 + i * res, y0 + j * res, poly) ? 1 : 0;

  const vidx = new Int32Array(nx * ny).fill(-1);
  const vx: number[] = [];
  const vy: number[] = [];
  const vd: number[] = [];
  const getV = (i: number, j: number) => {
    const k = j * nx + i;
    if (vidx[k] >= 0) return vidx[k];
    const x = x0 + i * res;
    const y = y0 + j * res;
    const [px, py, d] = closest(x, y, poly);
    if (inside[k]) {
      vx.push(x);
      vy.push(y);
      vd.push(d);
    } else {
      vx.push(px);
      vy.push(py);
      vd.push(0);
    }
    vidx[k] = vx.length - 1;
    return vidx[k];
  };
  const tris: number[] = [];
  const area = (a: number, b: number, c: number) =>
    (vx[b] - vx[a]) * (vy[c] - vy[a]) - (vx[c] - vx[a]) * (vy[b] - vy[a]);
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const c00 = inside[j * nx + i];
      const c10 = inside[j * nx + i + 1];
      const c01 = inside[(j + 1) * nx + i];
      const c11 = inside[(j + 1) * nx + i + 1];
      if (c00 + c10 + c01 + c11 === 0) continue;
      const a = getV(i, j);
      const b = getV(i + 1, j);
      const c = getV(i, j + 1);
      const d = getV(i + 1, j + 1);
      const t1: [number, number, number] = [a, b, d];
      const t2: [number, number, number] = [a, d, c];
      for (const t of [t1, t2]) if (area(t[0], t[1], t[2]) > 1e-7) tris.push(...t);
    }
  }

  const V = vx.length;
  const pos = new Float32Array(V * 2 * 3);
  const uv = new Float32Array(V * 2 * 2);
  const w = maxX - minX || 1;
  const h = maxY - minY || 1;
  const pw = o.profile ?? 0.5;
  for (let k = 0; k < V; k++) {
    const x = vx[k];
    const y = vy[k];
    const t = Math.min(vd[k] / edge, 1);
    const prof = depth * Math.pow(1 - (1 - t) * (1 - t), pw);
    const shared = -bend * x * x + (wrinkle ? wrinkle(x, y) * t : 0);
    pos.set([x, y, prof + shared], k * 3);
    pos.set([x, y, -prof + shared], (V + k) * 3);
    const u = (x - minX) / w;
    const v = (y - minY) / h;
    uv.set([u, v], k * 2);
    uv.set([1 - u, v], (V + k) * 2);
  }
  const index: number[] = tris.slice();
  for (let i = 0; i < tris.length; i += 3) index.push(tris[i] + V, tris[i + 2] + V, tris[i + 1] + V);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(index);
  g.addGroup(0, tris.length, 0);
  g.addGroup(tris.length, tris.length, 1);
  g.computeVertexNormals();
  g.userData.bounds = { minX, maxX, minY, maxY };
  return g;
}

export function mirrorHalf(right: P2[]): P2[] {
  // right half runs from top centre (x=0) to bottom centre (x=0)
  const left = right
    .slice(1, -1)
    .reverse()
    .map(([x, y]) => [-x, y] as P2);
  return [...right, ...left];
}
