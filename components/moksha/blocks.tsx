import { createContext, useContext, useRef } from 'react';
import { useFrame, useThree, type ThreeElements } from '@react-three/fiber';
import type { Group } from 'three';
import state, { lerp } from './store';

const offsetContext = createContext(0);

type BlockProps = ThreeElements['group'] & { offset?: number; factor: number };

/** A group that parallax-scrolls with the page at `factor` speed, placed at section `offset`. */
export function Block({ children, offset, factor, ...props }: BlockProps) {
  const { offset: parentOffset, sectionHeight } = useBlock();
  const ref = useRef<Group>(null!);
  const at = offset ?? parentOffset;
  useFrame(() => {
    ref.current.position.y = lerp(ref.current.position.y, (state.top.current / state.zoom) * factor, 0.1);
  });
  return (
    <offsetContext.Provider value={at}>
      <group {...props} position={[0, -sectionHeight * at * factor, 0]}>
        <group ref={ref}>{children}</group>
      </group>
    </offsetContext.Provider>
  );
}

export function useBlock() {
  const { sections, pages, zoom } = state;
  const { size, viewport } = useThree();
  const offset = useContext(offsetContext);
  const viewportWidth = viewport.width * zoom;
  const viewportHeight = viewport.height * zoom;
  const canvasWidth = viewportWidth / zoom;
  const canvasHeight = viewportHeight / zoom;
  const mobile = size.width < 700;
  const margin = canvasWidth * (mobile ? 0.2 : 0.1);
  const contentMaxWidth = canvasWidth * (mobile ? 0.8 : 0.6);
  const sectionHeight = canvasHeight * ((pages - 1) / (sections - 1));
  const offsetFactor = (offset + 1.0) / sections;
  return {
    viewport, offset, viewportWidth, viewportHeight, canvasWidth, canvasHeight,
    mobile, margin, contentMaxWidth, sectionHeight, offsetFactor,
  };
}
