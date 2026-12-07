import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Product } from '../data/products';
import { buildGarment } from './garments';

/**
 * Renders product images (front / side / back) from the procedural 3D garments
 * with one small offscreen renderer. Used by the product modal, the cart and the
 * add-to-bag animation. Real photos (product.images) are used when present.
 */

export type ViewName = 'front' | 'side' | 'back';
const ANGLES: Record<ViewName, number> = { front: 0, side: Math.PI / 2 - 0.25, back: Math.PI };

let renderer: THREE.WebGLRenderer | null = null;
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
const cache = new Map<string, string>();

function setup() {
  if (renderer) return;
  const canvas = document.createElement('canvas');
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(480, 600, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  scene.add(new THREE.HemisphereLight('#fff8ef', '#b9b2a8', 1.1));
  const key = new THREE.DirectionalLight('#ffffff', 1.6);
  key.position.set(-2, 3, 4);
  scene.add(key);
  camera = new THREE.PerspectiveCamera(26, 480 / 600, 0.1, 50);
}

export function snapshot(p: Product, view: ViewName): string {
  const img = p.images?.[view] ?? (view === 'front' ? p.images?.front : undefined);
  if (img) return import.meta.env.BASE_URL + img;
  const key = `${p.id}:${view}`;
  const hit = cache.get(key);
  if (hit) return hit;
  try {
    setup();
    const g = buildGarment(p);
    g.rotation.y = ANGLES[view];
    scene!.add(g);
    const box = new THREE.Box3().setFromObject(g);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const fit = Math.max(size.y, size.x * (600 / 480)) * 1.08;
    const dist = fit / 2 / Math.tan(THREE.MathUtils.degToRad(13));
    camera!.position.set(center.x, center.y, dist);
    camera!.lookAt(center);
    renderer!.render(scene!, camera!);
    const url = renderer!.domElement.toDataURL('image/png');
    scene!.remove(g);
    cache.set(key, url);
    return url;
  } catch {
    return '';
  }
}
