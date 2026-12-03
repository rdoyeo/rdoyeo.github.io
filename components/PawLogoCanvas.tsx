'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PMREMGenerator, type Mesh } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { makePawGeometry } from './paw-geometry';

/** Soft studio reflections without any HDR files to download. */
function Reflections() {
  const gl = useThree((s) => s.gl);
  const texture = useMemo(() => {
    const pmrem = new PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return env;
  }, [gl]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <primitive object={texture} attach="environment" />;
}

function Paw({ dark }: { dark: boolean }) {
  const ref = useRef<Mesh>(null!);
  const geometry = useMemo(() => makePawGeometry(), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useFrame((_, delta) => {
    if (!still) ref.current.rotation.y += delta * 1.1;
  });
  return (
    <mesh ref={ref} geometry={geometry} rotation={[0.25, still ? 0.5 : 0, 0]}>
      <meshPhysicalMaterial
        color={dark ? '#e9ede8' : '#101311'}
        transparent
        opacity={dark ? 0.5 : 0.6}
        roughness={0.05}
        metalness={0.1}
        clearcoat={1}
        clearcoatRoughness={0}
        envMapIntensity={dark ? 2.5 : 1.5}
      />
    </mesh>
  );
}

/** The nav logo: the hero's glass paw print, spinning. */
export default function PawLogoCanvas({ dark }: { dark: boolean }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 2.4], fov: 35 }} gl={{ alpha: true }} style={{ width: '100%', height: '100%' }}>
      <Reflections />
      <ambientLight intensity={0.4} />
      <directionalLight position={[2, 3, 4]} intensity={2} />
      <Paw dark={dark} />
    </Canvas>
  );
}
