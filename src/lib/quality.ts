/** Simple device-tier detection for the low-end fallback. Override with ?quality=low|high */
export interface Quality {
  low: boolean;
  /** how many items each side of the centre are rendered */
  range: number;
  dpr: [number, number];
  antialias: boolean;
  shadows: boolean;
}

function detect(): Quality {
  const params = new URLSearchParams(location.search);
  const forced = params.get('quality');
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const smallTouch = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 500;
  let low = cores <= 2 || mem <= 2 || (smallTouch && (cores <= 4 || mem <= 3));
  if (forced === 'low') low = true;
  if (forced === 'high') low = false;
  return low
    ? { low, range: 3, dpr: [1, 1.25], antialias: false, shadows: false }
    : { low, range: 6, dpr: [1, 2], antialias: true, shadows: true };
}

export const QUALITY = detect();

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
