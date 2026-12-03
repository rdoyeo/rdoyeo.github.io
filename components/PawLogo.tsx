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

/** The site logo: a spinning 3D glass paw, or the flat one where WebGL isn't available. */
export default function PawLogo({ dark, className }: { dark: boolean; className?: string }) {
  const webgl = useSyncExternalStore(noSubscribe, hasWebGL, () => false);
  return <span className={`block ${className ?? ''}`}>{webgl ? <PawLogoCanvas dark={dark} /> : flat()}</span>;
}
