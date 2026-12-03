import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useLoader, type ThreeElements } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Color, Vector3, type ColorRepresentation } from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { type CustomMaterial } from './materials';
import { useOverlay } from './hero-context';
import state, { lerp } from './store';

const HOVER = new Color('white');

/** Makes a line of 3D text a link: an invisible anchor laid over its letters. */
export type TextLink = {
  href: string;
  label: string;
  /** a repeat of a link on another line: hidden from screen readers and the tab order */
  repeat?: boolean;
  hovered: boolean;
  onHover: (hovered: boolean) => void;
};

type TextProps = Omit<ThreeElements['group'], 'children'> & {
  children: string;
  size?: number;
  left?: boolean;
  right?: boolean;
  top?: boolean;
  bottom?: boolean;
  color?: ColorRepresentation;
  opacity?: number;
  depth?: number;
  link?: TextLink;
};

/** Extruded 3D text whose letters wobble with scroll speed. */
export function Text({
  children, size = 1, left, right, top, bottom,
  color = 'white', opacity = 1, depth = 0.01, link, ...props
}: TextProps) {
  const overlay = useOverlay();
  const font = useLoader(FontLoader, state.font);
  const geometry = useMemo(
    () => new TextGeometry(children, { font, size: 1, depth, curveSegments: 32 }),
    [children, font, depth],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  // anchor the text by its bounding box; also note its centre and size for a link's hit area
  const { anchor, center, box } = useMemo(() => {
    const box = new Vector3();
    geometry.computeBoundingBox();
    const bounds = geometry.boundingBox!;
    bounds.getSize(box);
    const anchor: [number, number, number] = [left ? 0 : right ? -box.x : -box.x / 2, top ? 0 : bottom ? -box.y : -box.y / 2, 0];
    const center: [number, number, number] = [
      anchor[0] + (bounds.min.x + bounds.max.x) / 2,
      anchor[1] + (bounds.min.y + bounds.max.y) / 2,
      0,
    ];
    return { anchor, center, box };
  }, [geometry, left, right, top, bottom]);

  const material = useRef<CustomMaterial>(null!);
  const base = useMemo(() => new Color(color), [color]);
  useLayoutEffect(() => void material.current.color.copy(base), [base]);
  const last = useRef(state.top.current);
  const hovered = link?.hovered ?? false;
  useFrame(() => {
    material.current.shift = lerp(material.current.shift, (state.top.current - last.current) / 100, 0.1);
    last.current = state.top.current;
    if (link) material.current.color.lerp(hovered ? HOVER : base, 0.15);
  });

  return (
    <group {...props} scale={[size, size, 0.1]}>
      <mesh geometry={geometry} position={anchor} frustumCulled={false}>
        <customMaterial ref={material} transparent opacity={opacity} />
      </mesh>
      {link && (
        <Html portal={overlay} center position={center}>
          <a
            href={link.href}
            className="hit"
            aria-label={link.repeat ? undefined : link.label}
            aria-hidden={link.repeat || undefined}
            tabIndex={link.repeat ? -1 : undefined}
            style={{ width: box.x * size * state.zoom, height: box.y * size * state.zoom }}
            onPointerEnter={() => link.onHover(true)}
            onPointerLeave={() => link.onHover(false)}
            onFocus={() => link.onHover(true)}
            onBlur={() => link.onHover(false)}
          />
        </Html>
      )}
    </group>
  );
}

type MultilineTextProps = Omit<TextProps, 'children' | 'position' | 'link'> & {
  text: string;
  lineHeight?: number;
  position?: [number, number, number];
  /** link every line to one place; they light up together */
  link?: { href: string; label: string };
};

export function MultilineText({ text, lineHeight = 1, position = [0, 0, 0], link, ...props }: MultilineTextProps) {
  const [hovered, setHovered] = useState(false);
  return text.split('\n').map((line, index) => (
    <Text
      key={index}
      {...props}
      position={[position[0], position[1] - index * lineHeight, position[2]]}
      link={link && { ...link, repeat: index > 0, hovered, onHover: setHovered }}
    >
      {line}
    </Text>
  ));
}
