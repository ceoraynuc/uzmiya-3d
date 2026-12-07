/**
 * Mutable rail controller shared by the 3D scene and the DOM UI.
 * Kept outside React state so the 60 FPS loop never re-renders components.
 */
export const rail = {
  /** current (float) index at the centre */
  pos: 0,
  /** where the rail is heading */
  target: 0,
  /** smoothed velocity in items / second */
  vel: 0,
  dragging: false,
  /** px moved during the current pointer gesture (to tell click from drag) */
  moved: 0,
  count: 1,
  lastInput: 0,
  /** time (s) a 360° spin of the centre garment started, or -1 */
  spinStart: -1,
  /** camera distance, used to turn side garments edge-on to the viewer */
  camDist: 10,
};

export function wrapOffset(i: number, pos: number, n: number) {
  let o = i - pos;
  o = ((((o + n / 2) % n) + n) % n) - n / 2;
  return o;
}

export function step(d: number) {
  rail.target = Math.round(rail.target) + d;
  rail.lastInput = performance.now();
}

/** move to product index i the short way round */
export function goTo(i: number) {
  const o = wrapOffset(i, Math.round(rail.target), rail.count);
  rail.target = Math.round(rail.target) + Math.round(o);
  rail.lastInput = performance.now();
}

export function centerIndex() {
  const n = rail.count;
  return ((Math.round(rail.pos) % n) + n) % n;
}

export function spin() {
  rail.spinStart = performance.now() / 1000;
}

export function resetRail(count: number) {
  rail.count = Math.max(1, count);
  rail.pos = 0;
  rail.target = 0;
  rail.vel = 0;
}
