'use client';

import dynamic from 'next/dynamic';
import { useSyncExternalStore } from 'react';
import GlassPaw from './GlassPaw';

// takes the header's ink colour, so it suits both themes and the home page's dark scene
const flat = () => <GlassPaw className="block size-full text-[var(--ink)]" />;

// three.js loads after the page; the flat paw stands in meanwhile
const PawLogoCanvas = dynamic(() => import('./PawLogoCanvas'), { ssr: false, loading: flat });

const noSubscribe = () => () => {};
const hasWebGL = () => typeof WebGL2RenderingContext !== 'undefined';

// the menu bar is solid black on phone widths (globals.css), whatever the theme
const PHONE = '(width < 700px)';
const onPhoneChange = (notify: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener?.('change', notify);
  return () => query.removeEventListener?.('change', notify);
};
const isPhone = () => window.matchMedia(PHONE).matches;

/**
 * The site logo: a spinning 3D glass paw, or the flat one where WebGL isn't available.
 * `dark`: the menu bar behind it is dark, so the glass should catch light rather than shade.
 */
export default function PawLogo({ dark, className }: { dark: boolean; className?: string }) {
  const webgl = useSyncExternalStore(noSubscribe, hasWebGL, () => false);
  const phone = useSyncExternalStore(onPhoneChange, isPhone, () => false);
  return <span className={`block ${className ?? ''}`}>{webgl ? <PawLogoCanvas dark={dark || phone} /> : flat()}</span>;
}
