/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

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
 * Chinese ink-wash inspired bamboo groves framing the margins and corners across pages.
 * Uses pointer-events-none and balanced opacity so parchment typography remains crisp.
 */
export function BambooGroves() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
    >
      {/* Left Lower & Mid Bamboo Cluster */}
      <svg
        viewBox="0 0 260 600"
        fill="none"
        className="absolute -bottom-6 -left-8 h-[72vh] w-[220px] text-[#244B37] sm:left-0 sm:w-[250px] dark:text-[#879A78]"
      >
        <BambooStalk x={36} height={540} lean={24} width={9} segments={7} swayClass="bamboo-sway-slow" opacity={0.18} />
        <BambooStalk x={68} height={440} lean={34} width={7} segments={6} swayClass="bamboo-sway-mid" opacity={0.14} />
        <BambooStalk x={16} height={360} lean={16} width={6} segments={5} swayClass="bamboo-sway-alt" opacity={0.12} />
      </svg>

      {/* Right Lower & Mid Bamboo Cluster */}
      <svg
        viewBox="0 0 260 600"
        fill="none"
        className="absolute -right-8 -bottom-6 h-[76vh] w-[220px] text-[#244B37] sm:right-0 sm:w-[260px] dark:text-[#879A78]"
      >
        <BambooStalk x={218} height={560} lean={-26} width={9.5} segments={7} swayClass="bamboo-sway-alt" opacity={0.18} />
        <BambooStalk x={184} height={420} lean={-32} width={7} segments={6} swayClass="bamboo-sway-slow" opacity={0.14} />
        <BambooStalk x={240} height={320} lean={-12} width={5.5} segments={5} swayClass="bamboo-sway-mid" opacity={0.12} />
      </svg>

      {/* Top-Right Hanging Chinese Ink Bamboo Branch */}
      <svg
        viewBox="0 0 240 220"
        fill="none"
        className="bamboo-sway-slow absolute top-14 -right-4 hidden h-48 w-52 text-[#244B37] opacity-20 md:block dark:text-[#879A78] dark:opacity-18"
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

      {/* Top-Left Subtle Hanging Bamboo Sprig */}
      <svg
        viewBox="0 0 220 200"
        fill="none"
        className="bamboo-sway-alt absolute top-16 -left-4 hidden h-44 w-48 text-[#244B37] opacity-16 lg:block dark:text-[#879A78] dark:opacity-15"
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
  );
}
