import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Product } from '../data/products';
import { QUALITY, prefersReducedMotion } from '../lib/quality';
import { useStore } from '../store';
import { buildGarment, buildShadow } from './garments';
import { centerIndex, goTo, rail, step, wrapOffset } from './rail';
import { signTexture, woodTexture } from './textures';

export const RAIL_Y = 1.3;
const FLOOR_Y = -2.05;
const G = 1.12; // global garment scale

/** horizontal layout of an item at offset o from the centre */
export function layout(o: number, narrow: boolean) {
  const a = Math.min(Math.abs(o), 1);
  const s = Math.sign(o);
  const sp = narrow ? 0.62 : 0.8;
  const gap = narrow ? 0.62 : 0.72;
  const x = o * sp + s * gap * a;
  // side pieces turn (almost) edge-on to the camera, showing a sliver of the front
  const edge = Math.PI / 2 + Math.atan(Math.abs(x) / rail.camDist) - 0.3;
  return {
    x,
    z: 0.3 * (1 - a),
    rotY: -s * a * edge,
    scale: G * (1 + 0.2 * (1 - a)),
  };
}

const garmentCache = new Map<string, THREE.Group>();
function garmentFor(p: Product) {
  let g = garmentCache.get(p.id);
  if (!g) {
    g = buildGarment(p);
    garmentCache.set(p.id, g);
  }
  return g;
}

function useEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    return () => {
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
}

function CameraRig() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / size.height;
    const cam = camera as THREE.PerspectiveCamera;
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const narrow = aspect < 0.8;
    // fit ~9 garments across on desktop, the centre piece + neighbours on phones
    const dist = Math.max(narrow ? 8 : 9, (narrow ? 1.45 : 4.4) / (t * aspect));
    const half = dist * t;
    // keep the rail ~21% from the top of the screen
    const y = RAIL_Y - half * (narrow ? 0.44 : 0.58);
    rail.camDist = dist;
    cam.position.set(0, y, dist);
    cam.lookAt(0, y, 0);
    cam.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

function RailPipe() {
  const geo = useMemo(() => new THREE.CylinderGeometry(0.02, 0.02, 40, 12).rotateZ(Math.PI / 2), []);
  return (
    <mesh geometry={geo} position={[0, RAIL_Y, 0]}>
      <meshStandardMaterial color="#c9c9cc" metalness={0.92} roughness={0.25} />
    </mesh>
  );
}

function Sign({ narrow }: { narrow: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const mats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: '#a4733f', map: woodTexture(), roughness: 0.6 });
    const front = new THREE.MeshStandardMaterial({ map: signTexture(), roughness: 0.65 });
    return [side, side, side, side, front, side];
  }, []);
  const stringGeo = useMemo(() => new THREE.CylinderGeometry(0.004, 0.004, 1, 5), []);
  const reduced = prefersReducedMotion();
  useFrame(({ clock }) => {
    if (!ref.current || reduced) return;
    ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.8) * 0.012;
  });
  // pivot high above the board so it swings like a hanging sign
  const boardY = RAIL_Y + 0.78;
  return (
    <group ref={ref} position={[0, boardY + 1.2, -0.3]} scale={narrow ? 0.8 : 0.9}>
      {[-0.42, 0.42].map((x) => (
        <mesh key={x} geometry={stringGeo} position={[x, -0.6 / (narrow ? 0.8 : 0.9), 0]} scale={[1, 1.2 / (narrow ? 0.8 : 0.9), 1]}>
          <meshStandardMaterial color="#6e5a44" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, -1.2 / (narrow ? 0.8 : 0.9), 0]} material={mats}>
        <boxGeometry args={[1.12, 0.4, 0.045]} />
      </mesh>
    </group>
  );
}

interface ItemState {
  ang: number;
  angVel: number;
}

function Garments({ products, narrow }: { products: Product[]; narrow: boolean }) {
  const pivots = useRef<(THREE.Group | null)[]>([]);
  const turns = useRef<(THREE.Group | null)[]>([]);
  const shadows = useRef<(THREE.Mesh | null)[]>([]);
  const states = useRef<ItemState[]>([]);
  const lastCenter = useRef<string | null>(null);
  const lastAuto = useRef(0);
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const objects = useMemo(() => products.map(garmentFor), [products]);
  const shadowMeshes = useMemo(() => products.map(() => buildShadow()), [products]);
  const setCenter = useStore((s) => s.setCenter);
  const openModal = useStore((s) => s.openModal);

  useEffect(() => {
    states.current = products.map(() => ({ ang: 0, angVel: 0 }));
    lastCenter.current = null;
  }, [products]);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const n = products.length;
    if (!n) return;
    const now = performance.now();
    const st = useStore.getState();

    // autoplay
    if (st.autoplay && !st.modalId && !st.cartOpen && st.view === 'shop' && !rail.dragging) {
      if (now - rail.lastInput > 3500 && now - lastAuto.current > 3200) {
        lastAuto.current = now;
        rail.target = Math.round(rail.target) + 1;
      }
    }

    // inertia / easing toward the target
    const prev = rail.pos;
    if (!rail.dragging) {
      const k = reduced ? 1 : 1 - Math.exp(-dt * 7);
      rail.pos += (rail.target - rail.pos) * k;
      if (Math.abs(rail.target - rail.pos) < 0.0005) rail.pos = rail.target;
    }
    const v = (rail.pos - prev) / Math.max(dt, 1e-4);
    rail.vel += (v - rail.vel) * Math.min(1, dt * 12);

    const ci = centerIndex();
    const cid = products[ci]?.id ?? null;
    if (cid !== lastCenter.current) {
      lastCenter.current = cid;
      setCenter(cid);
    }

    const t = clock.elapsedTime;
    const spinT = rail.spinStart >= 0 ? now / 1000 - rail.spinStart : -1;
    for (let i = 0; i < n; i++) {
      const pivot = pivots.current[i];
      const turn = turns.current[i];
      const sh = shadows.current[i];
      if (!pivot || !turn) continue;
      const o = wrapOffset(i, rail.pos, n);
      const visible = Math.abs(o) <= QUALITY.range + 0.5;
      pivot.visible = visible;
      if (sh) sh.visible = visible && QUALITY.shadows;
      if (!visible) continue;
      const L = layout(o, narrow);
      // swing physics: garments lag behind the rail's motion
      const s = states.current[i] ?? (states.current[i] = { ang: 0, angVel: 0 });
      const target = reduced ? 0 : THREE.MathUtils.clamp(rail.vel * 0.045, -0.22, 0.22);
      s.angVel += ((target - s.ang) * 38 - s.angVel * 3.2) * dt;
      s.ang += s.angVel * dt;
      const idle = reduced ? 0 : Math.sin(t * 1.1 + i * 1.7) * 0.012;
      pivot.position.set(L.x, RAIL_Y, L.z);
      pivot.rotation.z = s.ang + idle;
      let rotY = L.rotY + (reduced ? 0 : Math.sin(t * 0.7 + i) * 0.03);
      if (i === ci && spinT >= 0) {
        const d = 1.6;
        if (spinT < d) {
          const e = spinT / d;
          rotY += Math.PI * 2 * (e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2);
        } else rail.spinStart = -1;
      }
      turn.rotation.y = rotY;
      turn.scale.setScalar(L.scale);
      if (sh) {
        sh.position.set(L.x, FLOOR_Y, L.z);
        const w = 1.0 + 0.6 * (1 - Math.min(Math.abs(o), 1));
        sh.scale.set(w, 1, 1.1);
      }
    }
  });

  const onClick = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (rail.moved > 6) return;
    if (i === centerIndex()) openModal(products[i].id);
    else goTo(i);
  };

  return (
    <>
      {products.map((p, i) => (
        <group key={p.id} ref={(el) => (pivots.current[i] = el)}>
          <group ref={(el) => (turns.current[i] = el)}>
            <primitive
              object={objects[i]}
              onClick={onClick(i)}
              onPointerOver={() => (document.body.style.cursor = 'pointer')}
              onPointerOut={() => (document.body.style.cursor = '')}
            />
          </group>
        </group>
      ))}
      {QUALITY.shadows &&
        products.map((p, i) => <primitive key={p.id + '-sh'} object={shadowMeshes[i]} ref={(el: THREE.Mesh) => (shadows.current[i] = el)} />)}
    </>
  );
}

function ReadySignal() {
  const setReady = useStore((s) => s.setReady);
  const frames = useRef(0);
  useFrame(() => {
    frames.current++;
    if (frames.current === 3) setReady();
  });
  return null;
}

export default function Scene({ products, paused }: { products: Product[]; paused?: boolean }) {
  const [dpr, setDpr] = useState<number>(Math.min(window.devicePixelRatio || 1, QUALITY.dpr[1]));
  const [narrow, setNarrow] = useState(() => innerWidth / innerHeight < 0.8);
  useEffect(() => {
    const on = () => setNarrow(innerWidth / innerHeight < 0.8);
    addEventListener('resize', on);
    return () => removeEventListener('resize', on);
  }, []);
  return (
    <Canvas
      dpr={dpr}
      frameloop={paused ? 'never' : 'always'}
      gl={{ antialias: QUALITY.antialias, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 30, near: 0.1, far: 60, position: [0, 0.1, 8] }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMappingExposure = 1.05;
      }}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <EnvironmentLights />
      <CameraRig />
      <RailPipe />
      <Sign narrow={narrow} />
      <Garments products={products} narrow={narrow} />
      <ReadySignal />
    </Canvas>
  );
}

function EnvironmentLights() {
  useEnvironment();
  return (
    <>
      <hemisphereLight args={['#fff8ef', '#b9b2a8', 1.1]} />
      <directionalLight position={[-3, 4, 5]} intensity={1.5} color="#fffaf2" />
      <directionalLight position={[4, 1, 3]} intensity={0.35} color="#f1ecff" />
    </>
  );
}

export { step };
