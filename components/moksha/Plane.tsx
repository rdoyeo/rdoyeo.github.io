import { useRef, type Ref } from 'react';
import { useFrame, type ThreeElements } from '@react-three/fiber';
import type { ColorRepresentation, Mesh, Texture } from 'three';
import { type CustomMaterial } from './materials';
import { useBlock } from './blocks';
import state, { lerp } from './store';

type PlaneProps = Omit<ThreeElements['mesh'], 'args' | 'ref'> & {
  ref?: Ref<Mesh>;
  color?: ColorRepresentation;
  shift?: number;
  opacity?: number;
  args?: ThreeElements['planeGeometry']['args'];
  map?: Texture;
};

export default function Plane({ color = 'white', shift = 1, opacity = 1, args, map, ref, ...props }: PlaneProps) {
  const { viewportHeight, offsetFactor } = useBlock();
  const material = useRef<CustomMaterial>(null!);
  const last = useRef(state.top.current);
  useFrame(() => {
    const { pages, top } = state;
    material.current.scale = lerp(material.current.scale, offsetFactor - top.current / ((pages - 1) * viewportHeight), 0.1);
    material.current.shift = lerp(material.current.shift, ((top.current - last.current) / shift) * 1.5, 0.1);
    last.current = top.current;
    material.current.invert = document.documentElement.getAttribute('data-mode') === 'light';
  });
  return (
    <mesh ref={ref} {...props}>
      <planeGeometry args={args} />
      <customMaterial ref={material} color={color} map={map ?? null} transparent opacity={opacity} />
    </mesh>
  );
}
