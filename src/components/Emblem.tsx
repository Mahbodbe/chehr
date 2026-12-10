import type { EmblemKey } from '../types/atlas';

interface EmblemProps {
  kind: EmblemKey;
  size?: number;
}

export function Emblem({ kind, size = 26 }: EmblemProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 32 32',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  switch (kind) {
    case 'sun-lotus':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="5" />
          <path d="M16 3v5M16 24v5M3 16h5M24 16h5M6.8 6.8l3.5 3.5M21.7 21.7l3.5 3.5M25.2 6.8l-3.5 3.5M10.3 21.7l-3.5 3.5" />
        </svg>
      );
    case 'twin-flames':
      return (
        <svg {...common}>
          <path d="M11 26c-4 0-6-3-6-6.5C5 14 11 7 11 7s4 5 4 10" />
          <path d="M21 26c4 0 6-3 6-6.5C27 14 21 7 21 7s-4 5-4 10" />
          <path d="M16 26v-7" />
        </svg>
      );
    case 'mithra-chariot':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="10" />
          <circle cx="16" cy="16" r="3" />
          <path d="M16 6v7M16 19v7M6 16h7M19 16h7M9 9l5 5M18 18l5 5M23 9l-5 5M14 18l-5 5" />
        </svg>
      );
    case 'cosmic-wheel':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" strokeDasharray="3 2.5" />
          <polygon points="16,7 24,16 16,25 8,16" />
          <circle cx="16" cy="16" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'polarity-mask':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" />
          <path d="M16 5a11 11 0 0 1 0 22V5z" fill="currentColor" fillOpacity="0.22" />
          <circle cx="11.5" cy="14" r="1.5" fill="currentColor" />
          <circle cx="20.5" cy="18" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'sirius-star':
      return (
        <svg {...common}>
          <path d="M16 3l3.2 9.8L29 16l-9.8 3.2L16 29l-3.2-9.8L3 16l9.8-3.2z" />
          <circle cx="16" cy="16" r="2" fill="currentColor" />
        </svg>
      );
    case 'golden-horn':
      return (
        <svg {...common}>
          <path d="M7 25c4-2 9-7 13-17 1 7-1 14-6 17" />
          <path d="M17 14l5-4M15 19l6-2M5 27h22" />
        </svg>
      );
    case 'simurgh-feather':
      return (
        <svg {...common}>
          <path d="M25 6C15 7 8 14 7 25c9-1 17-8 18-19z" />
          <path d="M7 25L21 11M13 19l-2-5M17 15l-2-4" />
        </svg>
      );
    case 'first-mortal':
      return (
        <svg {...common}>
          <circle cx="16" cy="9" r="3.5" />
          <path d="M16 12.5V26M9 17h14M10 26l6-6 6 6" />
        </svg>
      );
    case 'chalice-crown':
      return (
        <svg {...common}>
          <path d="M6 22h20l-2-11-4.5 4.5L16 9l-3.5 6.5L8 11l-2 11z" />
          <path d="M8 26h16" />
        </svg>
      );
    case 'serpent-peak':
      return (
        <svg {...common}>
          <path d="M4 25L16 7l12 18H4z" />
          <path d="M11 25c0-3 3-3 3-6s3-3 3-6" />
        </svg>
      );
    case 'renewal-orb':
      return (
        <svg {...common}>
          <path d="M25 16a9 9 0 1 1-2.6-6.4" />
          <path d="M25 6v5h-5" />
          <circle cx="16" cy="16" r="3" />
        </svg>
      );
    case 'hourglass-time':
      return (
        <svg {...common}>
          <path d="M8 5h16M8 27h16M10 5c0 6 6 8 6 11s-6 5-6 11M22 5c0 6-6 8-6 11s6 5 6 11" />
        </svg>
      );
    case 'scales-balance':
      return (
        <svg {...common}>
          <path d="M16 6v20M10 26h12M7 11h18" />
          <path d="M7 11l-3 7h6l-3-7zM25 11l-3 7h6l-3-7z" />
        </svg>
      );
    case 'forked-path':
      return (
        <svg {...common}>
          <path d="M16 27V15M16 15L8 7M16 15l8-8" />
          <path d="M8 12V7h5M24 12V7h-5" />
        </svg>
      );
    case 'logos-spiral':
      return (
        <svg {...common}>
          <path d="M16 16a2 2 0 1 1 2 2 4 4 0 1 1-4-4 7 7 0 1 1 7 7 10 10 0 1 1-10-10" />
        </svg>
      );
    case 'water-lotus':
      return (
        <svg {...common}>
          <path d="M16 6c-4 5-6 9-6 13a6 6 0 0 0 12 0c0-4-2-8-6-13z" />
          <path d="M5 24c3-2 6-2 11 0s8 2 11 0" />
        </svg>
      );
    case 'winged-faravahar':
      return (
        <svg {...common}>
          <circle cx="16" cy="14" r="4" />
          <path d="M4 13h8M20 13h8M6 17h6M20 17h6M12 24l4-6 4 6" />
        </svg>
      );
    case 'rostam-club':
      return (
        <svg {...common}>
          <path d="M7 25L20 12" />
          <circle cx="22.5" cy="9.5" r="4.5" />
          <path d="M22.5 5v9M18 9.5h9" />
        </svg>
      );
    case 'fire-torch':
      return (
        <svg {...common}>
          <path d="M16 5c4 4 6 7 6 10a6 6 0 0 1-12 0c0-3 2-6 6-10z" />
          <path d="M13 21h6l-1.5 6h-3L13 21z" />
        </svg>
      );
  }
}
