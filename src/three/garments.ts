import * as THREE from 'three';
import type { GarmentType, Product } from '../data/products';
import { inflate, mirrorHalf, type P2 } from './geometry';
import { blobShadow, bodyTexture, fabricNormal, shadeColor, sleeveTexture, woodTexture } from './textures';

/*
 * Procedural garments. Coordinates: the hanger hook sits on the rail at y = 0,
 * garments hang down (negative y). Geometries are cached per garment type and
 * shared by every product of that type; only materials/textures differ.
 */

interface TopSpec {
  kind: 'top';
  halfW: number;
  sY: number;
  neckW: number;
  neckDrop: number;
  hemY: number;
  hemCurve: number;
  slope: number;
  armhole: number;
  sleeve: { L: number; w0: number; w1: number; angle: number; long: boolean };
  collar: 'camp' | 'point' | 'polo' | 'crew' | 'vneck';
  buttons: number;
}

interface BottomSpec {
  kind: 'bottom';
  waistW: number;
  hipW: number;
  hemW: number;
  innerHem: number;
  crotchY: number;
  hemY: number;
  top: number;
}

const SPECS: Record<GarmentType, TopSpec | BottomSpec> = {
  camp: {
    kind: 'top', halfW: 0.48, sY: -0.17, neckW: 0.11, neckDrop: 0.1, hemY: -1.5, hemCurve: 0, slope: 0.08, armhole: 0.34,
    sleeve: { L: 0.4, w0: 0.38, w1: 0.34, angle: 0.72, long: false }, collar: 'camp', buttons: 5,
  },
  shirt: {
    kind: 'top', halfW: 0.44, sY: -0.17, neckW: 0.09, neckDrop: 0.07, hemY: -1.58, hemCurve: 0.09, slope: 0.08, armhole: 0.3,
    sleeve: { L: 1.25, w0: 0.28, w1: 0.19, angle: 0.13, long: true }, collar: 'point', buttons: 7,
  },
  polo: {
    kind: 'top', halfW: 0.46, sY: -0.17, neckW: 0.1, neckDrop: 0.08, hemY: -1.42, hemCurve: 0, slope: 0.08, armhole: 0.33,
    sleeve: { L: 0.36, w0: 0.36, w1: 0.32, angle: 0.7, long: false }, collar: 'polo', buttons: 2,
  },
  jersey: {
    kind: 'top', halfW: 0.46, sY: -0.17, neckW: 0.12, neckDrop: 0.2, hemY: -1.4, hemCurve: 0, slope: 0.09, armhole: 0.32,
    sleeve: { L: 0.38, w0: 0.35, w1: 0.31, angle: 0.7, long: false }, collar: 'vneck', buttons: 0,
  },
  knitpolo: {
    kind: 'top', halfW: 0.46, sY: -0.17, neckW: 0.1, neckDrop: 0.1, hemY: -1.46, hemCurve: 0, slope: 0.09, armhole: 0.3,
    sleeve: { L: 1.2, w0: 0.28, w1: 0.17, angle: 0.12, long: true }, collar: 'polo', buttons: 0,
  },
  knit: {
    kind: 'top', halfW: 0.47, sY: -0.17, neckW: 0.12, neckDrop: 0.08, hemY: -1.44, hemCurve: 0, slope: 0.09, armhole: 0.3,
    sleeve: { L: 1.2, w0: 0.29, w1: 0.17, angle: 0.12, long: true }, collar: 'crew', buttons: 0,
  },
  trousers: { kind: 'bottom', waistW: 0.36, hipW: 0.4, hemW: 0.42, innerHem: 0.035, crotchY: -0.9, hemY: -2.3, top: -0.2 },
  sweatpants: { kind: 'bottom', waistW: 0.37, hipW: 0.42, hemW: 0.36, innerHem: 0.05, crotchY: -0.92, hemY: -2.25, top: -0.2 },
};

function topOutline(s: TopSpec): P2[] {
  const right: P2[] = [];
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    right.push([s.neckW * Math.sin((t * Math.PI) / 2), s.sY - s.neckDrop * Math.cos((t * Math.PI) / 2)]);
  }
  if (s.collar === 'vneck') {
    right.splice(0, right.length, [0, s.sY - s.neckDrop], [s.neckW * 0.6, s.sY - s.neckDrop * 0.35], [s.neckW, s.sY]);
  }
  right.push([s.halfW * 0.97, s.sY - s.slope]);
  right.push([s.halfW, s.sY - s.slope - s.armhole]);
  const hemSide = s.hemY + s.hemCurve;
  right.push([s.halfW * 1.01, hemSide + 0.04]);
  for (let i = 6; i >= 0; i--) {
    const x = (s.halfW * 1.0 * i) / 6;
    right.push([x, s.hemY + s.hemCurve * Math.pow(x / s.halfW, 2) - (i === 6 ? 0 : 0)]);
  }
  return mirrorHalf(right);
}

function bottomOutline(s: BottomSpec): P2[] {
  return [
    [-s.waistW, s.top],
    [s.waistW, s.top],
    [s.hipW, s.top - 0.38],
    [s.hemW + 0.01, s.hemY + 0.6],
    [s.hemW, s.hemY],
    [s.innerHem, s.hemY],
    [0, s.crotchY],
    [-s.innerHem, s.hemY],
    [-s.hemW, s.hemY],
    [-s.hemW - 0.01, s.hemY + 0.6],
    [-s.hipW, s.top - 0.38],
  ];
}

interface TypeGeoms {
  body: THREE.BufferGeometry;
  sleeve?: THREE.BufferGeometry;
  collar?: THREE.BufferGeometry;
  pocket?: THREE.BufferGeometry;
  neckBand?: THREE.BufferGeometry;
  neckInner?: THREE.BufferGeometry;
  spec: TopSpec | BottomSpec;
}

const geomCache = new Map<GarmentType, TypeGeoms>();

function typeGeoms(type: GarmentType): TypeGeoms {
  const hit = geomCache.get(type);
  if (hit) return hit;
  const spec = SPECS[type];
  let out: TypeGeoms;
  if (spec.kind === 'top') {
    const len = -spec.hemY;
    const body = inflate(topOutline(spec), {
      res: 0.022,
      depth: 0.075,
      edge: 0.12,
      bend: 0.12,
      wrinkle: (x, y) => {
        const low = Math.max(0, Math.min(1, (-y - len * 0.45) / (len * 0.55)));
        const hang = 0.012 * Math.sin(x * 19 + Math.sin(y * 4) * 1.5) * low;
        const arm = 0.008 * Math.sin((Math.abs(x) * 1.3 + y) * 26) * Math.max(0, 1 - Math.abs(y + 0.55) * 3) * (Math.abs(x) > 0.2 ? 1 : 0);
        return hang + arm;
      },
    });
    const sl = spec.sleeve;
    const sleevePoly: P2[] = [
      [-sl.w0 / 2, 0.04],
      [sl.w0 / 2, 0],
      [sl.w1 / 2, -sl.L],
      [-sl.w1 / 2, -sl.L],
    ];
    const sleeve = inflate(sleevePoly, {
      res: 0.018,
      depth: 0.055,
      edge: 0.09,
      wrinkle: (x, y) => (sl.long ? 0.01 * Math.sin(y * 22 + x * 8) * Math.max(0, (-y - 0.3) / sl.L) : 0.004 * Math.sin(x * 30)),
    });
    let collar: THREE.BufferGeometry | undefined;
    if (spec.collar === 'camp') {
      collar = inflate(
        [
          [0.0, 0.0],
          [0.13, 0.04],
          [0.2, 0.0],
          [0.07, -0.33],
          [0.02, -0.12],
        ],
        { res: 0.012, depth: 0.012, edge: 0.03 },
      );
    } else if (spec.collar === 'point') {
      collar = inflate(
        [
          [0.0, 0.0],
          [0.11, 0.03],
          [0.14, -0.02],
          [0.08, -0.17],
          [0.01, -0.07],
        ],
        { res: 0.01, depth: 0.012, edge: 0.03 },
      );
    } else if (spec.collar === 'polo') {
      collar = inflate(
        [
          [0.0, 0.0],
          [0.12, 0.03],
          [0.17, -0.01],
          [0.1, -0.16],
          [0.015, -0.09],
        ],
        { res: 0.01, depth: 0.013, edge: 0.03 },
      );
    }
    const neckBand = new THREE.TorusGeometry(spec.neckW * 1.02, 0.022, 8, 24, Math.PI);
    // inside of the back panel, seen through the neckline
    const neckInner = new THREE.CircleGeometry(spec.neckW * 1.05, 20, Math.PI, Math.PI);
    let pocket: THREE.BufferGeometry | undefined;
    if (type === 'camp') {
      pocket = inflate(
        [
          [-0.1, 0.07],
          [0.1, 0.07],
          [0.1, -0.08],
          [0.0, -0.11],
          [-0.1, -0.08],
        ],
        { res: 0.012, depth: 0.01, edge: 0.03 },
      );
    }
    out = { body, sleeve, collar, neckBand, neckInner, pocket, spec };
  } else {
    const s = spec;
    const sweat = type === 'sweatpants';
    const body = inflate(bottomOutline(s), {
      res: 0.022,
      depth: 0.065,
      edge: 0.1,
      bend: 0.05,
      wrinkle: (x, y) => {
        const legT = Math.max(0, Math.min(1, (s.crotchY - y) / (s.crotchY - s.hemY)));
        let w = 0.012 * Math.sin(Math.abs(x) * 34 + y * 2) * legT;
        if (sweat) w += 0.018 * Math.sin(y * 34 + x * 6) * Math.max(0, (legT - 0.72) / 0.28);
        w += 0.006 * Math.sin(x * 40) * Math.max(0, 1 - Math.abs(y - s.top) * 8);
        return w;
      },
    });
    out = { body, spec };
  }
  geomCache.set(type, out);
  return out;
}

/* ---------------- shared hanger parts ---------------- */

let shared: {
  hook: THREE.BufferGeometry;
  neckWood: THREE.BufferGeometry;
  bar: THREE.BufferGeometry;
  clip: THREE.BufferGeometry;
  button: THREE.BufferGeometry;
  string: THREE.BufferGeometry;
  shadow: THREE.BufferGeometry;
  wood: THREE.Material;
  metal: THREE.Material;
  buttonLight: THREE.Material;
  buttonDark: THREE.Material;
  shadowMat: THREE.Material;
} | null = null;

function sharedParts() {
  if (shared) return shared;
  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.16, 0),
    new THREE.Vector3(0, -0.06, 0),
    new THREE.Vector3(0, 0.0, 0.025),
    new THREE.Vector3(0, 0.045, 0.0),
    new THREE.Vector3(0, 0.03, -0.028),
    new THREE.Vector3(0, -0.0, -0.03),
  ]);
  const hook = new THREE.TubeGeometry(hookCurve, 24, 0.0065, 6, false);
  const neckWood = new THREE.CapsuleGeometry(0.022, 0.24, 4, 10).rotateZ(Math.PI / 2);
  const bar = new THREE.CapsuleGeometry(0.022, 0.84, 4, 10).rotateZ(Math.PI / 2);
  const clip = new THREE.BoxGeometry(0.06, 0.07, 0.03);
  const button = new THREE.CylinderGeometry(0.014, 0.014, 0.008, 12).rotateX(Math.PI / 2);
  const stringCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.01, -0.1, 0.01),
    new THREE.Vector3(-0.01, -0.22, 0.015),
    new THREE.Vector3(0.0, -0.3, 0.01),
  ]);
  const string = new THREE.TubeGeometry(stringCurve, 16, 0.007, 5, false);
  const shadow = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const wood = new THREE.MeshStandardMaterial({ map: woodTexture(), color: '#ffffff', roughness: 0.55, metalness: 0 });
  const metal = new THREE.MeshStandardMaterial({ color: '#d4d4d6', roughness: 0.28, metalness: 0.9 });
  const buttonLight = new THREE.MeshStandardMaterial({ color: '#efe9dc', roughness: 0.4 });
  const buttonDark = new THREE.MeshStandardMaterial({ color: '#2a2520', roughness: 0.4 });
  const shadowMat = new THREE.MeshBasicMaterial({ map: blobShadow(), transparent: true, depthWrite: false, toneMapped: false });
  shared = { hook, neckWood, bar, clip, button, string, shadow, wood, metal, buttonLight, buttonDark, shadowMat };
  return shared;
}

/* ---------------- materials per product ---------------- */

interface ProductMats {
  front: THREE.Material;
  back: THREE.Material;
  sleeve?: THREE.Material;
  trim: THREE.Material;
  inner: THREE.Material;
}
const matCache = new Map<string, ProductMats>();

function fabricKind(p: Product) {
  if (p.type === 'knit' || p.type === 'knitpolo') return 'knit' as const;
  if (p.type === 'sweatpants') return 'fleece' as const;
  if (p.type === 'polo' || p.type === 'jersey') return 'pique' as const;
  return 'weave' as const;
}

function fabricMaterial(map: THREE.Texture, p: Product, repeat: number) {
  const nm = fabricNormal(fabricKind(p)).clone();
  nm.repeat.set(repeat, repeat);
  nm.needsUpdate = true;
  const sheen = fabricKind(p) === 'knit' || fabricKind(p) === 'fleece';
  return new THREE.MeshStandardMaterial({
    map,
    normalMap: nm,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: sheen ? 0.95 : 0.82,
    metalness: 0,
    envMapIntensity: 0.6,
  });
}

function productMats(p: Product, g: TypeGeoms): ProductMats {
  const hit = matCache.get(p.id);
  if (hit) return hit;
  const b = g.body.userData.bounds;
  const front = fabricMaterial(bodyTexture(p, b, 'front'), p, 9);
  const back = fabricMaterial(bodyTexture(p, b, 'back', 256), p, 9);
  let sleeve: THREE.Material | undefined;
  if (g.spec.kind === 'top') sleeve = fabricMaterial(sleeveTexture(p, g.spec.sleeve.long), p, 4);
  const trimColor = p.type === 'knitpolo' || p.type === 'polo' || p.type === 'jersey' ? p.accent : shadeColor(p.color, -0.03);
  const trim = new THREE.MeshStandardMaterial({
    color: trimColor,
    roughness: 0.85,
    normalMap: fabricNormal(p.type === 'knitpolo' || p.type === 'knit' ? 'knit' : 'weave'),
    normalScale: new THREE.Vector2(0.3, 0.3),
    side: THREE.DoubleSide,
  });
  const inner = new THREE.MeshStandardMaterial({ color: shadeColor(p.color, -0.12), roughness: 0.95, side: THREE.DoubleSide });
  const m = { front, back, sleeve, trim, inner };
  matCache.set(p.id, m);
  return m;
}

/* ---------------- image cut-out products ---------------- */

const imgCache = new Map<string, THREE.Texture>();
function imageMaterial(url: string) {
  let t = imgCache.get(url);
  if (!t) {
    t = new THREE.TextureLoader().load(import.meta.env.BASE_URL + url);
    t.colorSpace = THREE.SRGBColorSpace;
    imgCache.set(url, t);
  }
  return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, roughness: 0.9 });
}

/* ---------------- builder ---------------- */

export interface GarmentOptions {
  /** include soft floor blob shadow (scene only) */
  shadow?: boolean;
}

export function garmentLength(p: Product) {
  const s = SPECS[p.type];
  return s.kind === 'top' ? -s.hemY : -s.hemY;
}

/**
 * Build a garment on its hanger. The returned group has its origin at the hook
 * on the rail. Geometries/materials are shared, so building is cheap.
 */
export function buildGarment(p: Product): THREE.Group {
  const S = sharedParts();
  const root = new THREE.Group();
  root.name = p.id;
  const hook = new THREE.Mesh(S.hook, S.metal);
  root.add(hook);

  if (p.images?.front) {
    const len = garmentLength(p);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(len * 0.8, len), imageMaterial(p.images.front));
    plane.position.y = -0.18 - len / 2;
    root.add(plane);
    return root;
  }

  const g = typeGeoms(p.type);
  const m = productMats(p, g);
  const body = new THREE.Mesh(g.body, [m.front, m.back]);
  root.add(body);

  if (g.spec.kind === 'top') {
    const s = g.spec;
    const neckWood = new THREE.Mesh(S.neckWood, S.wood);
    neckWood.position.set(0, s.sY - 0.005, -0.01);
    root.add(neckWood);
    for (const side of [-1, 1]) {
      const sl = new THREE.Mesh(g.sleeve!, [m.sleeve!, m.sleeve!]);
      const ang = s.sleeve.angle;
      sl.position.set(side * (s.halfW - (s.sleeve.long ? 0.06 : 0.1)), s.sY - s.slope - (s.sleeve.long ? 0.07 : 0.05), s.sleeve.long ? 0.015 : 0.0);
      sl.rotation.z = side * ang;
      if (side < 0) sl.scale.x = -1;
      root.add(sl);
    }
    const inner = new THREE.Mesh(g.neckInner!, m.inner);
    inner.scale.set(1, (s.neckDrop + 0.03) / (s.neckW * 1.05), 1);
    inner.position.set(0, s.sY + 0.01, -0.035);
    root.add(inner);
    // collar back band (visible behind the neckline)
    const band = new THREE.Mesh(g.neckBand!, s.collar === 'crew' || s.collar === 'vneck' ? m.trim : m.trim);
    band.rotation.x = Math.PI / 2;
    band.scale.set(1, 0.55, 1);
    band.position.set(0, s.sY + 0.005, -0.01);
    root.add(band);
    if (s.collar === 'crew') {
      const front = new THREE.Mesh(g.neckBand!, m.trim);
      front.rotation.set(-Math.PI / 2, 0, 0);
      front.scale.set(1, 0.9, 0.7);
      front.position.set(0, s.sY - 0.01, 0.0);
      root.add(front);
    }
    if (g.collar) {
      for (const side of [-1, 1]) {
        const c = new THREE.Mesh(g.collar, m.trim);
        c.position.set(side * 0.015, s.sY + 0.015, 0.035);
        c.rotation.x = -0.25;
        if (side < 0) c.scale.x = -1;
        root.add(c);
      }
    }
    if (s.buttons) {
      const dark = new THREE.Color(p.color).getHSL({ h: 0, s: 0, l: 0 }).l > 0.5;
      const bm = dark ? S.buttonDark : S.buttonLight;
      const start = s.sY - (s.collar === 'polo' ? 0.13 : 0.2);
      const span = s.collar === 'polo' ? 0.1 : -s.hemY - 0.35 + s.sY;
      for (let i = 0; i < s.buttons; i++) {
        const btn = new THREE.Mesh(S.button, bm);
        const y = start - (s.buttons === 1 ? 0 : (i * span) / (s.buttons - 1));
        btn.position.set(0.005, y, 0.08);
        root.add(btn);
      }
    }
    if (g.pocket && p.print === 'wordmark') {
      const pk = new THREE.Mesh(g.pocket, [m.front, m.front]);
      pk.position.set(0.22, s.sY - 0.45, 0.075);
      root.add(pk);
    }
  } else {
    const s = g.spec;
    const bar = new THREE.Mesh(S.bar, S.wood);
    bar.position.set(0, -0.16, 0);
    root.add(bar);
    for (const side of [-1, 1]) {
      const clip = new THREE.Mesh(S.clip, S.metal);
      clip.position.set(side * 0.28, s.top + 0.005, 0);
      root.add(clip);
    }
    if (p.type === 'sweatpants') {
      for (const side of [-1, 1]) {
        const st = new THREE.Mesh(S.string, S.buttonLight);
        st.position.set(side * 0.03, s.top - 0.06, 0.07);
        st.rotation.z = side * 0.15;
        root.add(st);
      }
    } else {
      const btn = new THREE.Mesh(S.button, S.buttonDark);
      btn.position.set(0, s.top - 0.035, 0.068);
      root.add(btn);
    }
  }
  root.traverse((o) => {
    o.userData.productId = p.id;
  });
  return root;
}

export function buildShadow(): THREE.Mesh {
  const S = sharedParts();
  return new THREE.Mesh(S.shadow, S.shadowMat);
}
