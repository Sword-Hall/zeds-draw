import { CSSProperties, ReactNode, useEffect, useId, useRef, useState } from 'react';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Subtle drifting botanical pollen / parchment dust particles across the canvas.
 * Kept sparse and pointer-events-none for quiet atmosphere and mobile battery life.
 */
export function BotanicalPollenCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const count = width < 768 ? 12 : 22;
    const tones = [
      'rgba(177, 138, 82, 0.32)',
      'rgba(135, 154, 120, 0.28)',
      'rgba(177, 138, 82, 0.2)',
    ];

    const particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -0.08 - Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
      color: tones[idx % tones.length],
    }));

    const tick = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        for (const p of particles) {
          p.phase += 0.012;
          p.x += p.vx + Math.sin(p.phase) * 0.14;
          p.y += p.vy;

          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 opacity-75"
    />
  );
}

/**
 * Hand-drawn botanical ink sketch that draws itself into view on the homepage hero.
 */
export function BotanicalSketchHero({ className = '' }: { className?: string }) {
  const strokeStyle = (len: number, delayMs: number): CSSProperties => ({
    ['--sketch-len' as string]: String(len),
    animationDelay: `${delayMs}ms`,
  });

  return (
    <svg
      viewBox="0 0 260 120"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible text-[#3B3328] dark:text-[#D4C3A3] ${className}`}
    >
      {/* Main arching botanical stem */}
      <path
        d="M14 98 C58 92, 102 62, 152 46 C188 34, 218 28, 246 18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="sketch-path"
        style={strokeStyle(270, 80)}
      />
      {/* Secondary delicate tendril */}
      <path
        d="M84 74 C98 54, 114 34, 134 22"
        stroke="#244B37"
        strokeWidth="1.3"
        strokeLinecap="round"
        className="sketch-path dark:stroke-[#879A78]"
        style={strokeStyle(90, 260)}
      />
      {/* Leaves along stem */}
      <path
        d="M58 88 C46 74, 48 58, 66 56 C70 70, 68 82, 58 88 Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
        className="sketch-path"
        style={strokeStyle(110, 320)}
      />
      <path
        d="M108 62 C104 44, 118 32, 132 38 C130 52, 120 60, 108 62 Z"
        stroke="#244B37"
        strokeWidth="1.25"
        strokeLinejoin="round"
        className="sketch-path dark:stroke-[#879A78]"
        style={strokeStyle(105, 460)}
      />
      <path
        d="M146 48 C154 64, 172 68, 182 54 C170 44, 158 44, 146 48 Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
        className="sketch-path"
        style={strokeStyle(105, 580)}
      />
      <path
        d="M192 34 C194 18, 208 10, 222 18 C216 30, 204 34, 192 34 Z"
        stroke="#244B37"
        strokeWidth="1.25"
        strokeLinejoin="round"
        className="sketch-path dark:stroke-[#879A78]"
        style={strokeStyle(95, 700)}
      />
      {/* Wildflower blossom at tip */}
      <path
        d="M246 18 C240 8, 248 2, 254 10 C258 16, 252 22, 246 18 Z"
        stroke="#B18A52"
        strokeWidth="1.2"
        className="sketch-path"
        style={strokeStyle(60, 820)}
      />
      {/* Leaf veins */}
      <path
        d="M59 86 L63 63 M110 60 L124 44 M149 49 L170 54"
        stroke="#879A78"
        strokeWidth="1"
        strokeLinecap="round"
        className="sketch-path"
        style={strokeStyle(90, 880)}
      />
      {/* Antique gold pollen accents */}
      <circle cx="136" cy="20" r="2.2" fill="#B18A52" className="sketch-dot" style={{ animationDelay: '960ms' }} />
      <circle cx="232" cy="12" r="1.8" fill="#B18A52" className="sketch-dot" style={{ animationDelay: '1040ms' }} />
      <circle cx="176" cy="24" r="1.5" fill="#879A78" className="sketch-dot" style={{ animationDelay: '1120ms' }} />
    </svg>
  );
}

/**
 * Compact botanical ink divider with antique-gold center flourish for section headers.
 */
export function BotanicalSprigDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
      <div className="h-px flex-1 bg-[#D4C3A3] dark:bg-[#334137]" />
      <svg viewBox="0 0 48 18" width="48" height="18" fill="none" className="text-[#879A78]">
        <path
          d="M4 9 C12 9, 18 4, 24 9 C30 14, 36 9, 44 9"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M24 9 C20 3, 24 1, 28 5 C28 8, 26 9, 24 9 Z"
          stroke="#B18A52"
          strokeWidth="1.1"
        />
        <circle cx="24" cy="9" r="1.8" fill="#B18A52" />
      </svg>
      <div className="h-px flex-1 bg-[#D4C3A3] dark:bg-[#334137]" />
    </div>
  );
}

/**
 * Hero artwork wrapper that gently ripples with SVG liquid displacement on pointer move.
 * Falls back cleanly to a crisp static frame on touch devices and reduced-motion.
 */
export function LiquidArtworkFrame({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const filterId = useId().replace(/:/g, '');
  const dispRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const turbRef = useRef<SVGFETurbulenceElement | null>(null);
  const targetScaleRef = useRef(0);
  const currentScaleRef = useRef(0);
  const freqRef = useRef(0.014);
  const rafRef = useRef(0);
  const [enableLiquid, setEnableLiquid] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (finePointer && !prefersReducedMotion()) {
      setEnableLiquid(true);
    }
  }, []);

  useEffect(() => {
    if (!enableLiquid) return;
    let active = true;

    const animate = () => {
      if (!active) return;
      currentScaleRef.current += (targetScaleRef.current - currentScaleRef.current) * 0.14;
      targetScaleRef.current *= 0.94;

      if (dispRef.current) {
        dispRef.current.setAttribute('scale', currentScaleRef.current.toFixed(2));
      }
      if (turbRef.current && currentScaleRef.current > 0.15) {
        turbRef.current.setAttribute('baseFrequency', `${freqRef.current.toFixed(4)} ${(freqRef.current * 1.35).toFixed(4)}`);
      }
      rafRef.current = window.requestAnimationFrame(animate);
    };

    rafRef.current = window.requestAnimationFrame(animate);
    return () => {
      active = false;
      window.cancelAnimationFrame(rafRef.current);
    };
  }, [enableLiquid]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableLiquid || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    freqRef.current = 0.011 + nx * 0.008;
    targetScaleRef.current = 9.5;
  };

  const handlePointerLeave = () => {
    targetScaleRef.current = 0;
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden ${className}`}
    >
      {enableLiquid && (
        <svg className="sr-only" width="0" height="0" aria-hidden="true">
          <defs>
            <filter id={`liquid-${filterId}`}>
              <feTurbulence
                ref={turbRef}
                type="fractalNoise"
                baseFrequency="0.014 0.019"
                numOctaves="2"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                ref={dispRef}
                in="SourceGraphic"
                in2="noise"
                scale="0"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}
      <div
        className="h-full w-full"
        style={enableLiquid ? { filter: `url(#liquid-${filterId})` } : undefined}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Signature artwork portrait container with a delicate pigment particle dissolve moment on hover/focus.
 */
export function ParticlePortraitFrame({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDissolving, setIsDissolving] = useState(false);
  const activeRef = useRef(false);

  useEffect(() => {
    activeRef.current = isDissolving;
    if (!isDissolving || prefersReducedMotion()) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 270;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = ['#F0E5C9', '#B18A52', '#879A78', '#244B37', '#D4C3A3'];
    const specks = Array.from({ length: 48 }, (_, i) => ({
      x: width * (0.25 + Math.random() * 0.65),
      y: height * (0.15 + Math.random() * 0.7),
      vx: 0.4 + Math.random() * 1.15,
      vy: -0.35 + (Math.random() - 0.5) * 0.85,
      size: 1.5 + Math.random() * 2.8,
      alpha: 0.75 + Math.random() * 0.25,
      color: palette[i % palette.length],
    }));

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (const s of specks) {
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= 0.008;
        if (s.alpha <= 0 || s.x > width + 10) {
          s.x = width * (0.2 + Math.random() * 0.55);
          s.y = height * (0.15 + Math.random() * 0.7);
          s.alpha = 0.85;
        }
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (activeRef.current) {
        rafId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [isDissolving]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsDissolving(true)}
      onMouseLeave={() => setIsDissolving(false)}
      onFocus={() => setIsDissolving(true)}
      onBlur={() => setIsDissolving(false)}
      className={`relative overflow-hidden ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover transition-all duration-500 ease-out ${
          isDissolving ? 'scale-[1.03] opacity-90 saturate-[1.08]' : 'scale-100 opacity-100'
        }`}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
          isDissolving ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
