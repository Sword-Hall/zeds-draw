/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';

export function FlyingBird() {
  const [position, setPosition] = useState({ x: 15, y: 12, flip: false });

  useEffect(() => {
    let angle = 0;
    const interval = setInterval(() => {
      angle += 0.02;
      const x = 50 + 42 * Math.sin(angle * 0.8);
      const y = 12 + 7 * Math.cos(angle * 1.4);
      const flip = Math.sin(angle * 0.8) < 0;
      setPosition({ x, y, flip });
    }, 60);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-40 transition-all duration-1000 ease-out"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: `translate(-50%, -50%) scaleX(${position.flip ? -1 : 1})`,
      }}
    >
      <div className="relative animate-bounce">
        <svg
          width="44"
          height="38"
          viewBox="0 0 44 38"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-md text-[#244B37] dark:text-[#879A78]"
        >
          <path
            d="M40 15C33 15 27 19 21 24C15 19 9 15 2 17C9 8 19 4 30 8C35 10 38 13 40 15Z"
            fill="currentColor"
            fillOpacity="0.9"
          />
          <path
            d="M21 24C19 17 13 13 7 11C13 15 18 21 21 24Z"
            fill="#B18A52"
            className="origin-bottom-right animate-pulse"
          />
          <circle cx="37" cy="14" r="1.5" fill="#3B3328" />
          <path d="M40 15L43 16L40 17Z" fill="#B18A52" />
        </svg>
      </div>
    </div>
  );
}
