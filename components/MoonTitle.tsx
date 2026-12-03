import { covers, outline } from '@/lib/moonget';

/**
 * Text set in the hero's MOON GET! face, the one the home page's project titles use, as inline
 * SVGs sized like text: one per word, so long titles wrap, each 1em tall in `currentColor`.
 * Text the face can't draw (Korean, say) falls back to the page font. Server component.
 */
export default function MoonTitle({ text }: { text: string }) {
  if (!covers(text)) return <>{text}</>;
  // crop to the caps: the face's capitals sit between 0 and ~1150 units
  const top = -1180;
  const height = 1240;
  return (
    <span role="img" aria-label={text} className="inline-flex flex-wrap gap-x-[0.3em] gap-y-[0.2em]">
      {text.split(/\s+/).filter(Boolean).map((word, i) => {
        const o = outline(word);
        return (
          <svg key={i} aria-hidden="true" viewBox={`-20 ${top} ${o.width + 40} ${height}`} style={{ height: '1em', width: 'auto', overflow: 'visible' }}>
            <path d={o.d} fill="currentColor" fillRule="nonzero" />
          </svg>
        );
      })}
    </span>
  );
}
