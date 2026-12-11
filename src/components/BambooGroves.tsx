/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

function BambooLeafCluster({
  x,
  y,
  rotate = 0,
  scale = 1,
  flip = false,
}: {
  x: number;
  y: number;
  rotate?: number;
  scale?: number;
  flip?: boolean;
}) {
  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${flip ? -scale : scale}, ${scale})`}
    >
      {/* Fine twig */}
      <path
        d="M0 0 C12 -6, 24 -8, 36 -4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />
      {/* Traditional brush-stroke bamboo leaves */}
      <path
        d="M14 -4 C24 -18, 46 -20, 62 -10 C46 -2, 26 -1, 14 -4 Z"
        fill="currentColor"
        opacity="0.72"
      />
      <path
        d="M20 -4 C34 -6, 54 2, 68 14 C50 12, 32 4, 20 -4 Z"
        fill="currentColor"
        opacity="0.86"
      />
      <path
        d="M8 -2 C18 8, 32 22, 40 34 C24 24, 14 10, 8 -2 Z"
        fill="currentColor"
        opacity="0.62"
      />
      <path
        d="M28 -6 C38 -24, 52 -32, 64 -28 C52 -16, 40 -8, 28 -6 Z"
        fill="currentColor"
        opacity="0.54"
      />
    </g>
  );
}

function BambooStalk({
  x,
  height,
  lean = 0,
  width = 8,
  segments = 6,
  swayClass = 'bamboo-sway-slow',
  opacity = 0.22,
}: {
  x: number;
  height: number;
  lean?: number;
  width?: number;
  segments?: number;
  swayClass?: string;
  opacity?: number;
}) {
  const segH = height / segments;
  const baseY = 600;

  return (
    <g
      className={swayClass}
      style={{
        transformOrigin: `${x}px ${baseY}px`,
        opacity,
      }}
    >
      {Array.from({ length: segments }).map((_, idx) => {
        const y0 = baseY - idx * segH;
        const y1 = y0 - segH + 4;
        const x0 = x + (lean * idx) / segments;
        const x1 = x + (lean * (idx + 1)) / segments;
        const w = width * (1 - idx * 0.08);
        return (
          <g key={idx}>
            <line
              x1={x0}
              y1={y0}
              x2={x1}
              y2={y1}
              stroke="currentColor"
              strokeWidth={w}
              strokeLinecap="round"
            />
            {/* Bamboo node ring */}
            <line
              x1={x1 - w * 0.85}
              y1={y1}
              x2={x1 + w * 0.85}
              y2={y1 - 0.8}
              stroke="currentColor"
              strokeWidth={Math.max(1.8, w * 0.3)}
              strokeLinecap="round"
              opacity="0.9"
            />
            {idx >= 1 && (
              <BambooLeafCluster
                x={x1}
                y={y1}
                rotate={idx % 2 === 0 ? -12 : 16}
                scale={0.75 + (idx % 3) * 0.14}
                flip={idx % 2 === 1}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/**
 * Chinese ink-wash inspired bamboo groves framing the margins and corners across pages,
 * with subtle compositor-only mouse-parallax and gentle touch-sway physics.
 */
export function BambooGroves() {
  const leftClusterRef = useRef<HTMLDivElement | null>(null);
  const rightClusterRef = useRef<HTMLDivElement | null>(null);
  const topRightBranchRef = useRef<HTMLDivElement | null>(null);
  const topLeftBranchRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let touchSwayTarget = 0;
    let touchSwayCurrent = 0;
    let lastTouchX: number | null = null;
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      targetX = (e.clientX / w - 0.5) * 2;
      targetY = (e.clientY / h - 0.5) * 2;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        lastTouchX = e.touches[0].clientX;
        touchSwayTarget = 0.65;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const clientX = e.touches[0].clientX;
      if (lastTouchX !== null) {
        const delta = (clientX - lastTouchX) / Math.max(1, window.innerWidth);
        touchSwayTarget = Math.max(-1.6, Math.min(1.6, touchSwayTarget + delta * 9));
      }
      lastTouchX = clientX;
    };

    const handleTouchEnd = () => {
      lastTouchX = null;
    };

    const handleScroll = () => {
      const scrollRatio = Math.sin(window.scrollY * 0.004);
      touchSwayTarget = Math.max(-1.2, Math.min(1.2, scrollRatio * 0.55));
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.055;
      currentY += (targetY - currentY) * 0.055;
      touchSwayCurrent += (touchSwayTarget - touchSwayCurrent) * 0.06;
      touchSwayTarget *= 0.965;

      const swayAngle = currentX * 1.45 + touchSwayCurrent * 1.85;

      if (leftClusterRef.current) {
        const tx = currentX * 12 + touchSwayCurrent * 6;
        const ty = currentY * 8;
        leftClusterRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${(swayAngle * 0.9).toFixed(2)}deg)`;
      }

      if (rightClusterRef.current) {
        const tx = currentX * -15 + touchSwayCurrent * 7;
        const ty = currentY * 9;
        rightClusterRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${(swayAngle * -0.85).toFixed(2)}deg)`;
      }

      if (topRightBranchRef.current) {
        const tx = currentX * -9 + touchSwayCurrent * 5;
        const ty = currentY * -6;
        topRightBranchRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${(swayAngle * 0.75).toFixed(2)}deg)`;
      }

      if (topLeftBranchRef.current) {
        const tx = currentX * 8 + touchSwayCurrent * 4;
        const ty = currentY * -5;
        topLeftBranchRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${(swayAngle * -0.7).toFixed(2)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
    >
      {/* Left Lower & Mid Bamboo Cluster */}
      <div
        ref={leftClusterRef}
        className="absolute -bottom-6 -left-8 h-[72vh] w-[220px] will-change-transform sm:left-0 sm:w-[250px]"
        style={{ transformOrigin: 'bottom left' }}
      >
        <svg
          viewBox="0 0 260 600"
          fill="none"
          className="h-full w-full text-[#244B37] dark:text-[#879A78]"
        >
          <BambooStalk x={36} height={540} lean={24} width={9} segments={7} swayClass="bamboo-sway-slow" opacity={0.18} />
          <BambooStalk x={68} height={440} lean={34} width={7} segments={6} swayClass="bamboo-sway-mid" opacity={0.14} />
          <BambooStalk x={16} height={360} lean={16} width={6} segments={5} swayClass="bamboo-sway-alt" opacity={0.12} />
        </svg>
      </div>

      {/* Right Lower & Mid Bamboo Cluster */}
      <div
        ref={rightClusterRef}
        className="absolute -right-8 -bottom-6 h-[76vh] w-[220px] will-change-transform sm:right-0 sm:w-[260px]"
        style={{ transformOrigin: 'bottom right' }}
      >
        <svg
          viewBox="0 0 260 600"
          fill="none"
          className="h-full w-full text-[#244B37] dark:text-[#879A78]"
        >
          <BambooStalk x={218} height={560} lean={-26} width={9.5} segments={7} swayClass="bamboo-sway-alt" opacity={0.18} />
          <BambooStalk x={184} height={420} lean={-32} width={7} segments={6} swayClass="bamboo-sway-slow" opacity={0.14} />
          <BambooStalk x={240} height={320} lean={-12} width={5.5} segments={5} swayClass="bamboo-sway-mid" opacity={0.12} />
        </svg>
      </div>

      {/* Top-Right Hanging Chinese Ink Bamboo Branch */}
      <div
        ref={topRightBranchRef}
        className="absolute top-14 -right-4 hidden h-48 w-52 will-change-transform md:block"
        style={{ transformOrigin: 'top right' }}
      >
        <svg
          viewBox="0 0 240 220"
          fill="none"
          className="bamboo-sway-slow h-full w-full text-[#244B37] opacity-20 dark:text-[#879A78] dark:opacity-18"
          style={{ transformOrigin: '240px 0px' }}
        >
          <path
            d="M238 8 C196 34, 152 64, 108 106"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M174 52 C148 82, 128 112, 114 146"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <BambooLeafCluster x={196} y={36} rotate={140} scale={0.95} />
          <BambooLeafCluster x={152} y={66} rotate={152} scale={1.05} />
          <BambooLeafCluster x={122} y={124} rotate={120} scale={0.9} />
          <BambooLeafCluster x={108} y={106} rotate={165} scale={0.85} />
        </svg>
      </div>

      {/* Top-Left Subtle Hanging Bamboo Sprig */}
      <div
        ref={topLeftBranchRef}
        className="absolute top-16 -left-4 hidden h-44 w-48 will-change-transform lg:block"
        style={{ transformOrigin: 'top left' }}
      >
        <svg
          viewBox="0 0 220 200"
          fill="none"
          className="bamboo-sway-alt h-full w-full text-[#244B37] opacity-16 dark:text-[#879A78] dark:opacity-15"
          style={{ transformOrigin: '0px 0px' }}
        >
          <path
            d="M4 12 C48 36, 88 64, 126 102"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <BambooLeafCluster x={48} y={36} rotate={24} scale={0.9} />
          <BambooLeafCluster x={88} y={64} rotate={34} scale={1} />
          <BambooLeafCluster x={126} y={102} rotate={16} scale={0.82} />
        </svg>
      </div>
    </div>
  );
}
