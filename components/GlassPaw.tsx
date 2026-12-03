'use client';

import { useId } from 'react';

/**
 * The site logo: the glass paw print from the home page scene, drawn flat.
 * Same outline as the 3D paw in components/moksha/Glass.tsx (y flipped for SVG).
 * Tinted with currentColor, so it reads as light glass on dark and dark glass on light.
 * Decorative unless given a `label`.
 */
export default function GlassPaw({ className, label }: { className?: string; label?: string }) {
  const id = useId();
  const fill = `${id}-fill`;
  const edge = `${id}-edge`;
  const toes = [
    { cx: -0.43, cy: -0.1, angle: -25.8 },
    { cx: -0.16, cy: -0.33, angle: -6.9 },
    { cx: 0.16, cy: -0.33, angle: 6.9 },
    { cx: 0.43, cy: -0.1, angle: 25.8 },
  ];
  const shape = { fill: `url(#${fill})`, stroke: `url(#${edge})`, strokeWidth: 0.035 };
  return (
    <svg viewBox="-0.62 -0.56 1.24 1.12" className={className} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.32" />
          <stop offset="0.55" stopColor="currentColor" stopOpacity="0.08" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={edge} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="1" />
          <stop offset="0.5" stopColor="currentColor" stopOpacity="0.35" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <path
        {...shape}
        d="M0 -0.02C0.25 -0.02 0.42 0.2 0.4 0.38C0.38 0.55 0.15 0.55 0 0.48C-0.15 0.55 -0.38 0.55 -0.4 0.38C-0.42 0.2 -0.25 -0.02 0 -0.02Z"
      />
      {toes.map(({ cx, cy, angle }) => (
        <ellipse key={cx} {...shape} cx={cx} cy={cy} rx="0.12" ry="0.165" transform={`rotate(${angle} ${cx} ${cy})`} />
      ))}
      {/* specular glints along the upper-left bevels */}
      <g fill="none" stroke="currentColor" strokeWidth="0.03" strokeLinecap="round" opacity="0.9">
        <path d="M-0.28 0.12C-0.2 0.06 -0.1 0.04 -0.02 0.05" />
        {toes.map(({ cx, cy, angle }) => (
          <path key={cx} d={`M${cx - 0.07} ${cy - 0.06}Q${cx - 0.05} ${cy - 0.13} ${cx} ${cy - 0.14}`} transform={`rotate(${angle} ${cx} ${cy})`} />
        ))}
      </g>
    </svg>
  );
}
