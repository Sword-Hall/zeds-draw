import { CSSProperties, useEffect, useRef, useState } from 'react';

interface BotanicalViewTransitionProps {
  transitionKey: string;
}

interface LeafParticleSpec {
  left: string;
  top: string;
  size: number;
  driftX: string;
  fallY: string;
  rotStart: string;
  rotEnd: string;
  delay: string;
  duration: string;
  toneClass: string;
  opacity: number;
}

const LEAF_PATTERNS: LeafParticleSpec[][] = [
  [
    {
      left: '10%',
      top: '76px',
      size: 24,
      driftX: '34px',
      fallY: '185px',
      rotStart: '-24deg',
      rotEnd: '36deg',
      delay: '0ms',
      duration: '880ms',
      toneClass: 'text-[#244B37] dark:text-[#879A78]',
      opacity: 0.56,
    },
    {
      left: '26%',
      top: '62px',
      size: 19,
      driftX: '-28px',
      fallY: '215px',
      rotStart: '18deg',
      rotEnd: '-38deg',
      delay: '65ms',
      duration: '940ms',
      toneClass: 'text-[#879A78] dark:text-[#A3B895]',
      opacity: 0.62,
    },
    {
      left: '44%',
      top: '70px',
      size: 22,
      driftX: '42px',
      fallY: '170px',
      rotStart: '-12deg',
      rotEnd: '48deg',
      delay: '110ms',
      duration: '860ms',
      toneClass: 'text-[#B18A52] dark:text-[#C99F61]',
      opacity: 0.48,
    },
    {
      left: '64%',
      top: '64px',
      size: 26,
      driftX: '-36px',
      fallY: '230px',
      rotStart: '28deg',
      rotEnd: '-26deg',
      delay: '40ms',
      duration: '980ms',
      toneClass: 'text-[#244B37] dark:text-[#879A78]',
      opacity: 0.5,
    },
    {
      left: '79%',
      top: '82px',
      size: 18,
      driftX: '24px',
      fallY: '165px',
      rotStart: '-34deg',
      rotEnd: '24deg',
      delay: '140ms',
      duration: '830ms',
      toneClass: 'text-[#516446] dark:text-[#90A682]',
      opacity: 0.58,
    },
    {
      left: '90%',
      top: '68px',
      size: 21,
      driftX: '-44px',
      fallY: '195px',
      rotStart: '12deg',
      rotEnd: '-44deg',
      delay: '90ms',
      duration: '910ms',
      toneClass: 'text-[#B18A52] dark:text-[#C99F61]',
      opacity: 0.46,
    },
  ],
  [
    {
      left: '14%',
      top: '68px',
      size: 21,
      driftX: '-26px',
      fallY: '195px',
      rotStart: '16deg',
      rotEnd: '-42deg',
      delay: '30ms',
      duration: '910ms',
      toneClass: 'text-[#879A78] dark:text-[#A3B895]',
      opacity: 0.58,
    },
    {
      left: '34%',
      top: '78px',
      size: 25,
      driftX: '38px',
      fallY: '220px',
      rotStart: '-20deg',
      rotEnd: '42deg',
      delay: '95ms',
      duration: '960ms',
      toneClass: 'text-[#244B37] dark:text-[#879A78]',
      opacity: 0.52,
    },
    {
      left: '55%',
      top: '60px',
      size: 20,
      driftX: '-32px',
      fallY: '180px',
      rotStart: '24deg',
      rotEnd: '-32deg',
      delay: '15ms',
      duration: '870ms',
      toneClass: 'text-[#B18A52] dark:text-[#C99F61]',
      opacity: 0.5,
    },
    {
      left: '73%',
      top: '74px',
      size: 23,
      driftX: '30px',
      fallY: '210px',
      rotStart: '-16deg',
      rotEnd: '38deg',
      delay: '130ms',
      duration: '920ms',
      toneClass: 'text-[#516446] dark:text-[#90A682]',
      opacity: 0.54,
    },
    {
      left: '87%',
      top: '66px',
      size: 18,
      driftX: '-38px',
      fallY: '175px',
      rotStart: '10deg',
      rotEnd: '-46deg',
      delay: '70ms',
      duration: '860ms',
      toneClass: 'text-[#244B37] dark:text-[#879A78]',
      opacity: 0.52,
    },
  ],
];

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Non-blocking botanical sumi-e ink wash and drifting bamboo leaves overlay
 * triggered gently whenever switching between studio sections.
 */
export function BotanicalViewTransition({ transitionKey }: BotanicalViewTransitionProps) {
  const prevKeyRef = useRef<string>(transitionKey);
  const counterRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const [activeBurst, setActiveBurst] = useState<{ id: number; variant: number } | null>(
    null
  );

  useEffect(() => {
    if (prevKeyRef.current === transitionKey) return;
    prevKeyRef.current = transitionKey;

    if (prefersReducedMotion()) return;

    counterRef.current += 1;
    const nextBurst = {
      id: counterRef.current,
      variant: counterRef.current % LEAF_PATTERNS.length,
    };
    setActiveBurst(nextBurst);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setActiveBurst(null);
      timerRef.current = null;
    }, 1180);
  }, [transitionKey]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!activeBurst) return null;

  const leaves = LEAF_PATTERNS[activeBurst.variant];

  return (
    <div
      key={activeBurst.id}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {/* Delicate Sumi-e Celadon Ink-Wash Ripples */}
      <div
        className="animate-ink-wash absolute -top-20 left-[8%] h-[360px] w-[480px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(135,154,120,0.16)_0%,rgba(36,75,55,0.06)_44%,transparent_72%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(135,154,120,0.18)_0%,rgba(58,111,82,0.08)_46%,transparent_74%)]"
        style={
          {
            '--wash-x-start': '-8%',
            '--wash-y-start': '-10%',
            '--wash-x-end': '6%',
            '--wash-y-end': '8%',
          } as CSSProperties
        }
      />

      <div
        className="animate-ink-wash absolute top-10 right-[6%] h-[320px] w-[420px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(177,138,82,0.13)_0%,rgba(135,154,120,0.05)_48%,transparent_72%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(201,159,97,0.14)_0%,rgba(135,154,120,0.06)_48%,transparent_74%)]"
        style={
          {
            animationDelay: '70ms',
            '--wash-x-start': '8%',
            '--wash-y-start': '-6%',
            '--wash-x-end': '-5%',
            '--wash-y-end': '7%',
          } as CSSProperties
        }
      />

      {/* Top Rice-Paper Ink Mist Brush Sweep */}
      <div className="animate-ink-sweep absolute top-14 right-0 left-0 h-28 bg-gradient-to-r from-transparent via-[#879A78]/10 to-transparent dark:via-[#879A78]/12" />

      {/* Drifting Brush-Stroke Bamboo Leaves */}
      {leaves.map((leaf, idx) => (
        <svg
          key={idx}
          viewBox="0 0 64 26"
          width={leaf.size}
          height={Math.round((leaf.size * 26) / 64)}
          fill="none"
          className={`animate-bamboo-leaf-fall absolute ${leaf.toneClass}`}
          style={
            {
              left: leaf.left,
              top: leaf.top,
              '--leaf-drift-x': leaf.driftX,
              '--leaf-fall-y': leaf.fallY,
              '--leaf-rot-start': leaf.rotStart,
              '--leaf-rot-end': leaf.rotEnd,
              '--leaf-delay': leaf.delay,
              '--leaf-duration': leaf.duration,
              '--leaf-max-opacity': String(leaf.opacity),
            } as CSSProperties
          }
        >
          {/* Tapered bamboo leaf brush stroke with center vein */}
          <path
            d="M3 13 C17 3, 41 2, 60 12 C42 22, 18 22, 3 13 Z"
            fill="currentColor"
          />
          <path
            d="M8 13 C22 11, 38 11, 53 12"
            stroke="#FCFBF7"
            strokeOpacity="0.35"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </svg>
      ))}
    </div>
  );
}
