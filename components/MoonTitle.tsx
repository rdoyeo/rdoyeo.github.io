import { outline } from '@/lib/moonget';

/**
 * A heading set in the hero's MOON GET! face, as an inline SVG sized like text: its height
 * follows the font size (1em per line) and it takes `currentColor`. Server component.
 */
export default function MoonTitle({ text, className }: { text: string; className?: string }) {
  const o = outline(text);
  // crop to the caps: the face's capitals sit between 0 and ~1150 units
  const top = -1180;
  const height = 1240;
  return (
    <svg
      viewBox={`-20 ${top} ${o.width + 40} ${height}`}
      className={`moon-title ${className ?? ''}`}
      style={{ height: '1em', width: 'auto', overflow: 'visible' }}
      role="img"
      aria-label={text}
    >
      <path d={o.d} fill="currentColor" fillRule="nonzero" />
    </svg>
  );
}
