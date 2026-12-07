import type { SVGProps } from 'react';

const base = (p: SVGProps<SVGSVGElement>) => ({
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
  ...p,
});

export const IconBag = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M5 8h14l-1 12H6L5 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);
export const IconHeart = ({ filled, ...p }: SVGProps<SVGSVGElement> & { filled?: boolean }) => (
  <svg {...base(p)} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
  </svg>
);
export const IconSearch = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </svg>
);
export const IconClose = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const IconLeft = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const IconRight = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const IconRotate = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M20 12a8 8 0 1 1-2.3-5.6" />
    <path d="M20 4v4h-4" />
    <text x="12" y="15" fontSize="7" textAnchor="middle" fill="currentColor" stroke="none" fontWeight="700">
      3D
    </text>
  </svg>
);
export const IconPause = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M9 6v12M15 6v12" />
  </svg>
);
export const IconPlay = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M8 5.5v13l10-6.5-10-6.5Z" fill="currentColor" />
  </svg>
);
export const IconHanger = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M12 7a2 2 0 1 1 2-2c0 1.2-2 1.6-2 3l9 6.5a1 1 0 0 1-.6 1.8H3.6a1 1 0 0 1-.6-1.8L12 8" />
  </svg>
);

/** Original UZMIYA paper shopping bag */
export const PaperBag = ({ size = 120 }: { size?: number }) => (
  <svg width={size} height={size * 1.18} viewBox="0 0 100 118" aria-hidden="true" focusable={false}>
    <defs>
      <linearGradient id="kraft" x1="0" x2="1">
        <stop offset="0" stopColor="#d3a66f" />
        <stop offset="1" stopColor="#c29158" />
      </linearGradient>
    </defs>
    <path d="M30 30 C30 6, 70 6, 70 30" fill="none" stroke="#6b4a2a" strokeWidth="3.2" strokeLinecap="round" />
    <rect x="8" y="26" width="84" height="90" rx="3" fill="url(#kraft)" />
    <rect x="8" y="26" width="84" height="9" fill="#b6844d" />
    <circle cx="30" cy="31" r="2" fill="#6b4a2a" />
    <circle cx="70" cy="31" r="2" fill="#6b4a2a" />
    <g transform="translate(50 66)" stroke="#3c2512" fill="none" strokeWidth="1.6" strokeLinecap="round">
      <path d="M0 -9a2.4 2.4 0 1 1 2.4-2.4c0 1.4-2.4 1.9-2.4 3.4l10 7H-10l10-7" />
    </g>
    <text x="50" y="88" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="5.5" letterSpacing="2" fill="#3c2512" fontWeight="600">
      CONTEMPORARY
    </text>
    <text x="50" y="102" textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="17" fill="#3c2512">
      Uzmiya
    </text>
  </svg>
);
