'use client';

/**
 * The home page hero: a port of pmndrs/examples "moksha" (8cbb7f6) —
 * https://github.com/pmndrs/examples/tree/8cbb7f6d04bdd844221af4ebef55b75ccb8b6184/examples/moksha
 *
 * An orthographic three.js scene of parallax blocks (3D text, photos with an RGB-split
 * wobble, black stripes, a refractive diamond and glass paw prints) driven by a native scroll
 * area laid over the canvas. Each section after the title is a project from content/projects.ts.
 * It fills its positioned parent and scrolls inside it, so the menu bar stays put.
 * Copy lives in ./store.ts; images, font and model in /public/moksha.
 */

import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type UIEvent } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { LinearFilter, TextureLoader, type Mesh, type Texture } from 'three';
import { Text, MultilineText } from './Text';
import Glass from './Glass';
import Plane from './Plane';
import { Block, useBlock } from './blocks';
import type { CustomMaterial } from './materials';
import state, { lerp } from './store';
import { HeroContext, useOverlay } from './hero-context';
import { sulphur } from './font';
import { heroOffset } from '@/lib/hero-link';

/** Photos sample with plain linear minification, as in the original. */
class LinearTextureLoader extends TextureLoader {
  load(...[url, onLoad, onProgress, onError]: Parameters<TextureLoader['load']>) {
    return super.load(url, (texture) => {
      texture.minFilter = LinearFilter;
      onLoad?.(texture);
    }, onProgress, onError);
  }
}

/** Bare domains in the project data ('example.com') become absolute links. */
const toHref = (url: string) => (/^([a-z]+:|\/|#)/i.test(url) ? url : `https://${url}`);

function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

const CSS = `
.moksha{background:#0c0f13;color:#8b8b8b;font-size:18px;line-height:1.5}
.moksha ::selection{background:#2ddab8;color:#fff}
.moksha canvas{display:block}
.moksha .bottom-left{padding:24px;white-space:nowrap;transform:translate3d(0,-100%,0)!important}
@media (min-width:53em){.moksha .bottom-left{padding:0 0 32px 60px}}
.moksha .bottom-left.above-footer{padding-bottom:112px}
.moksha .hit{display:block;padding:0;border:0;border-radius:12px;background:transparent;cursor:pointer}
.moksha .hit:focus-visible{outline:2px solid #2ddab8;outline-offset:6px}
.moksha .outro-link{color:#fff;text-decoration:underline;text-decoration-color:#545454;text-underline-offset:6px;transition:text-decoration-color .15s,color .15s}
.moksha .outro-link:hover{color:#2fe8c3;text-decoration-color:#2fe8c3}
.moksha .outro-link:focus-visible{outline:2px solid #2ddab8;outline-offset:4px;border-radius:2px}
.moksha .project{display:flex;flex-direction:column;gap:12px}
.moksha .project-meta{font-family:var(--font-plex),monospace;font-size:12px;letter-spacing:.1em;text-transform:uppercase}
.moksha .project-tagline{margin:0;color:#fff;font-size:22px;line-height:1.3}
.moksha .project p{margin:0}
.moksha .project a{color:#fff;text-decoration:underline;text-decoration-color:#545454;text-underline-offset:4px}
.moksha .project a:hover,.moksha .project a:focus-visible{text-decoration-color:#fff}
.moksha .project-buttons{display:flex;flex-wrap:wrap;gap:12px;padding-top:4px}
.moksha .project .project-button{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 20px;border:1px solid #fff;border-radius:6px;font-weight:700;text-decoration:none;transition:background-color .15s,color .15s}
.moksha .project .project-button.primary{background:#fff;color:#0c0f13}
.moksha .project .project-button.primary:hover{background:#8b8b8b;border-color:#8b8b8b}
.moksha .project .project-button.secondary{background:transparent;color:#fff;border-color:#545454}
.moksha .project .project-button.secondary:hover{border-color:#fff}
.moksha .project a:focus-visible{outline:2px solid #2ddab8;outline-offset:3px}
`;

/** A dark veil that fades out once everything has loaded. */
function Startup({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady]);
  const ref = useRef<Mesh>(null!);
  useFrame(() => {
    const material = ref.current.material as CustomMaterial;
    material.opacity = lerp(material.opacity, 0, 0.025);
  });
  return <Plane ref={ref} color="#0e0e0f" position={[0, 0, 200]} scale={[100, 100, 1]} />;
}

type ParagraphProps = Omit<(typeof state.paragraphs)[number], 'image'> & { image: Texture; index: number };

/** One project: its name in 3D type, a photo, and the details beneath it. */
function Paragraph({ image, index, offset, factor, aspect, ...project }: ParagraphProps) {
  const { contentMaxWidth: w, canvasWidth, margin, mobile } = useBlock();
  const overlay = useOverlay();
  const size = aspect < 1 && !mobile ? 0.65 : 1;
  const alignRight = (canvasWidth - w * size - margin) / 2;
  const pixelWidth = w * state.zoom * size;
  const left = !(index % 2);
  const color = index % 2 ? '#D40749' : '#2FE8C3';
  return (
    <Block factor={factor} offset={offset}>
      <group position={[left ? -alignRight : alignRight, 0, 0]}>
        <Plane
          map={image}
          args={[1, 1, 32, 32]}
          shift={75}
          scale={[w * size, (w * size) / aspect, 1]}
          frustumCulled={false}
        />
        <Html
          portal={overlay}
          style={{ width: pixelWidth / (mobile ? 1 : 2), textAlign: left || mobile ? 'left' : 'right' }}
          position={[left || mobile ? (-w * size) / 2 : 0, (-w * size) / 2 / aspect - 0.4, 1]}
        >
          <article className="project">
            <h2 className="sr-only">{project.name}</h2>
            <span className="project-meta">{project.status} · {project.date}</span>
            <h3 className="project-tagline">{project.tagline}</h3>
            <p>
              {project.desc[0]}
              <a href={toHref(project.descLink ?? '#')}>{project.desc[1]}</a>
              {project.desc[2]}
            </p>
            <p><span className="project-meta">Stack</span> {project.stack}</p>
            {(project.link || project.github) && (
              <div className="project-buttons" style={{ justifyContent: left || mobile ? 'flex-start' : 'flex-end' }}>
                {project.link && (
                  <a href={toHref(project.link)} className="project-button primary">Visit Site <ArrowIcon /></a>
                )}
                {project.github && (
                  <a href={toHref(project.github)} className="project-button secondary"><GitHubIcon /> GitHub <ArrowIcon /></a>
                )}
              </div>
            )}
          </article>
        </Html>
        <Text
          left={left}
          right={!left}
          size={w * 0.04}
          color={color}
          top
          position={[((left ? -w : w) * size) / 2, (w * size) / aspect / 2 + 0.5, -1]}
        >
          {project.name}
        </Text>
        <Block factor={0.2}>
          <Text
            opacity={0.5}
            size={w * 0.5}
            color="#1A1E2A"
            position={[((left ? w : -w) / 2) * size, (w * size) / aspect / 1, -10]}
          >
            {'0' + (index + 1)}
          </Text>
        </Block>
      </group>
    </Block>
  );
}

function Content() {
  const images = useLoader(LinearTextureLoader, state.paragraphs.map(({ image }) => image));
  const { contentMaxWidth: w, canvasWidth, canvasHeight, mobile } = useBlock();
  const overlay = useOverlay();
  return (
    <>
      <Block factor={1} offset={0}>
        <Block factor={1.2}>
          <Text left size={w * 0.15} position={[-w / 3.2, 0.5, -1]} color="#d40749">
            {state.title}
          </Text>
        </Block>
        <Block factor={1.0}>
          <Html portal={overlay} className="bottom-left" style={{ color: 'white' }} position={[-canvasWidth / 2, -canvasHeight / 2, 0]}>
            {state.intro[0]}{mobile ? <br /> : ' '}{state.intro[1]}
          </Html>
        </Block>
      </Block>
      <Block factor={1.2} offset={5.7}>
        <MultilineText
          top
          left
          size={w * 0.15}
          lineHeight={w / 5}
          position={[-w / 3.5, 0, -1]}
          color="#2fe8c3"
          text={state.writing.text}
          link={{ href: state.writing.href, label: state.writing.label }}
        />
      </Block>
      {state.paragraphs.map((props, index) => (
        <Paragraph key={index} index={index} {...props} image={images[index]} />
      ))}
      {state.stripes.map(({ offset, color, height }, index) => (
        <Block key={index} factor={-1.5} offset={offset}>
          <Plane args={[50, height, 32, 32]} shift={-4} color={color} rotation={[0, 0, Math.PI / 8]} position={[0, 0, -10]} />
        </Block>
      ))}
      <Block factor={1.25} offset={8}>
        <Html portal={overlay} style={{ color: 'white' }} className="bottom-left above-footer" position={[-canvasWidth / 2, -canvasHeight / 2, 0]}>
          <a href={state.outro.href} className="outro-link">{state.outro.text}</a>
        </Html>
      </Block>
    </>
  );
}

// the footer floats over the scene: its colours match the menu bar's
const DARK_FOOTER = { '--muted': '#949b95', '--line': '#272c28' } as CSSProperties;

/** `footer` is rendered at the very end of the hero's scroll, over the scene, with no background. */
export default function MokshaHero({ footer }: { footer?: ReactNode }) {
  const scrollArea = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null!);
  const hero = useMemo(() => ({
    overlay,
    scrollToOffset: (offset: number) => {
      const area = scrollArea.current;
      if (!area) return;
      // a block at section `offset` sits centred when the scroll is offset × one section's height
      const top = offset * area.clientHeight * ((state.pages - 1) / (state.sections - 1));
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      area.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    },
  }), []);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onScroll = (e: UIEvent<HTMLDivElement>) => { state.top.current = e.currentTarget.scrollTop; };
  useEffect(() => {
    state.top.current = scrollArea.current?.scrollTop ?? 0;
  }, []);
  // /#projects (the nav's Projects link) and /#project-<n> (search results) scroll to a project,
  // on arrival and on each click
  useEffect(() => {
    const toProjects = () => {
      const offset = heroOffset(location.hash);
      if (offset !== null) hero.scrollToOffset(offset);
    };
    toProjects();
    window.addEventListener('hashchange', toProjects);
    return () => window.removeEventListener('hashchange', toProjects);
  }, [hero]);
  return (
    <div className={`moksha ${sulphur.className} absolute inset-0 overflow-hidden`}>
      <style>{CSS}</style>
      <Canvas
        linear
        dpr={[1, 2]}
        orthographic
        camera={{ zoom: state.zoom, position: [0, 0, 500] }}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* the loading label lives outside the canvas: an <Html> fallback crashes on unmount under React 19.3 */}
        <HeroContext.Provider value={hero}>
          <Suspense fallback={null}>
            <Content />
            <Glass />
            <Startup onReady={onReady} />
          </Suspense>
        </HeroContext.Provider>
      </Canvas>
      {!ready && (
        <p className="absolute top-1/2 left-1/2 m-0 -translate-x-1/2 -translate-y-1/2" role="status">Loading...</p>
      )}
      <div ref={scrollArea} onScroll={onScroll} className="absolute inset-0 overflow-auto overscroll-contain">
        <h2 className="sr-only">Projects</h2>
        <div ref={overlay} className="sticky top-0 z-10 h-0" />
        {Array.from({ length: state.sections }, (_, index) => (
          <div
            key={index}
            id={'0' + index}
            className={index === state.sections - 1 ? 'relative' : undefined}
            style={{ height: `${(state.pages / state.sections) * 100}%` }}
          >
            {index === state.sections - 1 && footer && (
              <div className="absolute inset-x-0 bottom-0" style={DARK_FOOTER}>{footer}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
