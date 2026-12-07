'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Color, DoubleSide, ShaderMaterial, type Mesh } from 'three';
import { makePawGeometry } from './paw-geometry';

/**
 * Clear glass, like the paw prints in the hero: the body is see-through (the page behind
 * shows through the transparent canvas) and only the surface catches light — bright rims
 * where it turns away from you, and reflections of a studio lit in the site's colours
 * (white overhead, the hero's orange and crimson to the sides). Output is premultiplied, so
 * reflections add light over whatever is behind instead of covering it.
 */
class GlassMaterial extends ShaderMaterial {
  constructor(dark: boolean) {
    super({
      uniforms: { tint: { value: new Color(dark ? '#ffffff' : '#101311') }, dark: { value: dark ? 1 : 0 } },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          vec4 world = modelMatrix * vec4(position, 1.0);
          vNormal = normalize(mat3(modelMatrix) * normal);
          vView = cameraPosition - world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }`,
      fragmentShader: `
        uniform vec3 tint;
        uniform float dark;
        varying vec3 vNormal;
        varying vec3 vView;
        float lobe(vec3 r, vec3 dir, float sharpness) {
          return pow(max(dot(r, normalize(dir)), 0.0), sharpness);
        }
        void main() {
          vec3 n = normalize(vNormal);
          if (!gl_FrontFacing) n = -n;
          vec3 v = normalize(vView);
          vec3 r = reflect(-v, n);
          float fresnel = pow(1.0 - abs(dot(n, v)), 2.5);
          float white = lobe(r, vec3(0.0, 1.0, 0.35), 10.0) * 1.4 + lobe(r, vec3(-0.6, 0.3, 0.75), 40.0) * 2.0;
          float orange = lobe(r, vec3(1.0, -0.15, 0.3), 18.0);
          float crimson = lobe(r, vec3(-1.0, -0.3, -0.1), 18.0);
          vec3 light = tint * (white + fresnel * 0.85)
            + vec3(0.98, 0.49, 0.34) * orange * 0.6
            + vec3(0.83, 0.03, 0.29) * crimson * 0.6;
          float cover = clamp(max(max(light.r, light.g), light.b) * 0.8 + fresnel * 0.4 + 0.04, 0.0, 1.0);
          // on a dark page the glass adds light; on a light one its edges darken instead
          gl_FragColor = vec4(mix(tint * cover, light, dark), cover);
        }`,
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
      side: DoubleSide,
    });
  }
}

function Paw({ dark }: { dark: boolean }) {
  const ref = useRef<Mesh>(null!);
  const geometry = useMemo(() => makePawGeometry(), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  // rebuilt when the theme flips, which is rare
  const material = useMemo(() => new GlassMaterial(dark), [dark]);
  useEffect(() => () => material.dispose(), [material]);
  const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useFrame((_, delta) => {
    if (!still) ref.current.rotation.y += delta * 1.1;
  });
  return <mesh ref={ref} geometry={geometry} material={material} rotation={[0.25, still ? 0.5 : 0, 0]} />;
}

/** The nav logo: the hero's glass paw print, spinning. */
export default function PawLogoCanvas({ dark }: { dark: boolean }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 2.4], fov: 35 }} gl={{ alpha: true, premultipliedAlpha: true }} style={{ width: '100%', height: '100%' }}>
      <Paw dark={dark} />
    </Canvas>
  );
}
