import React, { useMemo } from "react";
import { G } from "../../constants";

export const VitalWave = ({ color = G.gold, amp = 1, h = 50 }: any) => {
  const pts = useMemo(() => {
    const arr = [];
    for (let x = 0; x <= 220; x += 5) {
      const y =
        h / 2 +
        (x > 30 && x < 60
          ? -18 * amp * Math.sin(((x - 30) / 30) * Math.PI)
          : x > 90 && x < 110
          ? 14 * amp * Math.sin(((x - 90) / 20) * Math.PI)
          : x > 130 && x < 170
          ? -10 * amp * Math.sin(((x - 130) / 40) * Math.PI)
          : 0);
      arr.push(`${x},${y}`);
    }
    return arr.join(" ");
  }, [amp, h]);

  return (
    <svg width="100%" height={h} viewBox={`0 0 220 ${h}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`wg${amp}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity="0" />
          <stop offset="30%" stopColor={color} stopOpacity="1" />
          <stop offset="70%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <filter id="glow2">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <polyline
        points={pts}
        fill="none"
        stroke={`url(#wg${amp})`}
        strokeWidth="1.5"
        filter="url(#glow2)"
      />
      <circle r="4" fill={color} opacity="0.9" filter="url(#glow2)">
        <animateMotion
          dur="3s"
          repeatCount="indefinite"
          path={`M0,${h / 2} ${pts
            .split(" ")
            .slice(1)
            .map((p) => `L${p}`)
            .join(" ")}`}
        />
      </circle>
    </svg>
  );
};
