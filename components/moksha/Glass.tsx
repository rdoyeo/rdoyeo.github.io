import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Color, LinearSRGBColorSpace, Object3D, WebGLRenderTarget, type Group, type InstancedBufferAttribute, type InstancedMesh, type Mesh } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { BackfaceMaterial, RefractionMaterial } from './materials';
import { useBlock } from './blocks';
import state, { lerp } from './store';
import { makePawGeometry } from '../paw-geometry';
import { useHero } from './hero-context';

const dummy = new Object3D();
// the hero background (#0c0f13) as raw output values: the canvas is `linear`, so no conversion.
// Clearing the env pass to this, not transparent black, lets empty space refract as clear glass.
const BACKGROUND = new Color().setRGB(0x0c / 255, 0x0f / 255, 0x13 / 255, LinearSRGBColorSpace);

type Placed = { x: number; offset: number; factor: number; pos: { y: number; set(x: number, y: number, z: number): unknown } };

/** Parallax-scroll a glass object the same way the blocks move. */
function follow(data: Placed, mobile: boolean, sectionHeight: number) {
  data.pos.set(
    mobile ? 0 : data.x,
    lerp(data.pos.y, -sectionHeight * data.offset * data.factor + (state.top.current / state.zoom) * data.factor, 0.1),
    0,
  );
}

/**
 * Refractive glass: the hero diamond and a trail of paw prints, each a button that scrolls to
 * its project and lights up when hovered. This takes over rendering for
 * the whole canvas: it draws the scene into an env target, the glass's back faces into a
 * normal target, then composites the refracting front faces on top.
 */
export default function Glass() {
  const gltf = useLoader(GLTFLoader, state.diamond);
  const diamondGeometry = (gltf.nodes.pCone1_lambert1_0 as Mesh).geometry;
  useLayoutEffect(() => void diamondGeometry.center(), [diamondGeometry]);
  const pawGeometry = useMemo(() => makePawGeometry(), []);
  useEffect(() => () => pawGeometry.dispose(), [pawGeometry]);

  const { size, gl } = useThree();
  const { contentMaxWidth, sectionHeight, mobile } = useBlock();
  const diamonds = useRef<InstancedMesh>(null!);
  const paws = useRef<InstancedMesh>(null!);
  // a group follows each paw print, carrying its button: clicking scrolls to the print's project
  const anchors = useRef<Group[]>([]);
  const hero = useHero();
  // which print the pointer (or focus) is on, and each print's glow, eased toward it
  const hovered = useRef(-1);
  const glow = useRef<InstancedBufferAttribute>(null!);
  const [glowValues] = useState(() => new Float32Array(state.paws.length));
  const ratio = gl.getPixelRatio();

  const [envFbo, backfaceFbo, backfaceMaterial, refractionMaterial] = useMemo(() => {
    const w = size.width * ratio;
    const h = size.height * ratio;
    const env = new WebGLRenderTarget(w, h);
    const backface = new WebGLRenderTarget(w, h);
    return [
      env,
      backface,
      new BackfaceMaterial(),
      new RefractionMaterial({ envMap: env.texture, backfaceMap: backface.texture, resolution: [w, h] }),
    ] as const;
  }, [size, ratio]);
  useEffect(() => () => {
    envFbo.dispose();
    backfaceFbo.dispose();
    backfaceMaterial.dispose();
    refractionMaterial.dispose();
  }, [envFbo, backfaceFbo, backfaceMaterial, refractionMaterial]);

  useFrame(({ gl, scene, camera, clock }) => {
    const t = clock.getElapsedTime() / 2;
    state.diamonds.forEach((data, i) => {
      const s = (contentMaxWidth / 35) * data.scale;
      follow(data, mobile, sectionHeight);
      dummy.position.copy(data.pos);
      dummy.rotation.set(t, t, t);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      diamonds.current.setMatrixAt(i, dummy.matrix);
    });
    diamonds.current.instanceMatrix.needsUpdate = true;

    state.paws.forEach((data, i) => {
      const s = contentMaxWidth * 0.28 * data.scale;
      follow(data, mobile, sectionHeight);
      dummy.position.copy(data.pos);
      // rock gently so the bevels catch the light, each print slightly out of phase
      dummy.rotation.set(Math.sin(t * 1.3 + i) * 0.45, Math.cos(t + i) * 0.55, data.tilt);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      paws.current.setMatrixAt(i, dummy.matrix);
    });
    paws.current.instanceMatrix.needsUpdate = true;
    state.paws.forEach((data, i) => {
      anchors.current[i]?.position.copy(data.pos);
      glow.current.setX(i, lerp(glow.current.getX(i), hovered.current === i ? 1 : 0, 0.15));
    });
    glow.current.needsUpdate = true;

    gl.autoClear = false;
    gl.setClearColor(BACKGROUND, 1);
    camera.layers.set(0);
    gl.setRenderTarget(envFbo);
    gl.clearColor();
    gl.render(scene, camera);
    gl.clearDepth();
    camera.layers.set(1);
    diamonds.current.material = paws.current.material = backfaceMaterial;
    gl.setRenderTarget(backfaceFbo);
    gl.clearDepth();
    gl.render(scene, camera);
    camera.layers.set(0);
    gl.setRenderTarget(null);
    gl.clear();
    gl.render(scene, camera);
    gl.clearDepth();
    camera.layers.set(1);
    diamonds.current.material = paws.current.material = refractionMaterial;
    gl.render(scene, camera);
  }, 1);

  return (
    <group position={[0, 0, 50]}>
      <instancedMesh ref={diamonds} layers={1} args={[diamondGeometry, refractionMaterial, state.diamonds.length]} frustumCulled={false} />
      <instancedMesh ref={paws} layers={1} args={[pawGeometry, refractionMaterial, state.paws.length]} frustumCulled={false}>
        <instancedBufferAttribute ref={glow} attach="geometry-attributes-glow" args={[glowValues, 1]} />
      </instancedMesh>
      {state.paws.map((paw, i) => {
        const size = contentMaxWidth * 0.28 * paw.scale * state.zoom;
        const on = () => { hovered.current = i; };
        const off = () => { if (hovered.current === i) hovered.current = -1; };
        return (
          <group key={i} ref={(g) => { if (g) anchors.current[i] = g; }}>
            <Html portal={hero?.overlay} center>
              <button
                type="button"
                className="hit"
                aria-label={paw.label}
                title={paw.label}
                style={{ width: size, height: size, borderRadius: '50%' }}
                onClick={() => hero?.scrollToOffset(paw.to)}
                onPointerEnter={on}
                onPointerLeave={off}
                onFocus={on}
                onBlur={off}
              />
            </Html>
          </group>
        );
      })}
    </group>
  );
}
