import { BackSide, Color, ShaderMaterial, type Texture } from 'three';
import { extend, type ThreeElement } from '@react-three/fiber';

/** Flat colour or texture with a scroll-driven wobble (vertex) and RGB split (fragment). */
export class CustomMaterial extends ShaderMaterial {
  constructor() {
    super({
      vertexShader: `uniform float scale;
      uniform float shift;
      varying vec2 vUv;
      void main() {
        vec3 pos = position;
        pos.y = pos.y + ((sin(uv.x * 3.1415926535897932384626433832795) * shift * 2.0) * 0.125);
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos,1.);
      }`,
      fragmentShader: `uniform sampler2D tex;
      uniform float hasTexture;
      uniform float invert;
      uniform float shift;
      uniform float scale;
      uniform vec3 color;
      uniform float opacity;
      varying vec2 vUv;
      void main() {
        float angle = 1.55;
        vec2 p = (vUv - vec2(0.5, 0.5)) * (1.0 - scale) + vec2(0.5, 0.5);
        vec2 offset = shift / 4.0 * vec2(cos(angle), sin(angle));
        vec4 cr = texture2D(tex, p + offset);
        vec4 cga = texture2D(tex, p);
        vec4 cb = texture2D(tex, p - offset);
        vec3 photo = vec3(cr.r, cga.g, cb.b);
        // in light mode the whole page is inverted (globals.css); pre-invert photos so they come out true
        if (invert == 1.0) photo = 1.0 - photo;
        if (hasTexture == 1.0) gl_FragColor = vec4(photo, cga.a);
        else gl_FragColor = vec4(color, opacity);
      }`,
      uniforms: {
        tex: { value: null },
        hasTexture: { value: 0 },
        invert: { value: 0 },
        scale: { value: 0 },
        shift: { value: 0 },
        opacity: { value: 1 },
        color: { value: new Color('white') },
      },
    });
  }

  set scale(value: number) { this.uniforms.scale.value = value; }
  get scale(): number { return this.uniforms.scale.value; }

  set shift(value: number) { this.uniforms.shift.value = value; }
  get shift(): number { return this.uniforms.shift.value; }

  set map(value: Texture | null) {
    this.uniforms.hasTexture.value = value ? 1 : 0;
    this.uniforms.tex.value = value;
  }
  get map(): Texture | null { return this.uniforms.tex.value; }

  set invert(value: boolean) { this.uniforms.invert.value = value ? 1 : 0; }
  get invert(): boolean { return this.uniforms.invert.value === 1; }

  get color(): Color { return this.uniforms.color.value; }
}

// `opacity` is a plain field on THREE.Material, so a subclass can't redeclare it as an
// accessor; install the pair on the prototype. Material's constructor assigns opacity
// before the uniforms exist, hence the guard.
Object.defineProperty(CustomMaterial.prototype, 'opacity', {
  configurable: true,
  get(this: CustomMaterial): number { return this.uniforms.opacity.value; },
  set(this: CustomMaterial, value: number) { if (this.uniforms) this.uniforms.opacity.value = value; },
});

extend({ CustomMaterial });

declare module '@react-three/fiber' {
  interface ThreeElements {
    customMaterial: ThreeElement<typeof CustomMaterial>;
  }
}

/** Writes view-space normals of back faces, sampled by the refraction pass. */
export class BackfaceMaterial extends ShaderMaterial {
  constructor() {
    super({
      vertexShader: `varying vec3 worldNormal;
      void main() {
        vec4 transformedNormal = vec4(normal, 0.);
        vec4 transformedPosition = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          transformedNormal = instanceMatrix * transformedNormal;
          transformedPosition = instanceMatrix * transformedPosition;
        #endif
        worldNormal = normalize(modelViewMatrix * transformedNormal).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * transformedPosition;
      }`,
      fragmentShader: `varying vec3 worldNormal;
      void main() {
        gl_FragColor = vec4(worldNormal, 1.0);
      }`,
      side: BackSide,
    });
  }
}

type RefractionOptions = { envMap: Texture; backfaceMap: Texture; resolution: [number, number] };

/** Two-sided refraction of the rendered scene behind the diamonds. */
export class RefractionMaterial extends ShaderMaterial {
  constructor(options: RefractionOptions) {
    super({
      vertexShader: `varying vec3 worldNormal;
      varying vec3 viewDirection;
      // 0..1 per instance: lights a paw print up like the logo while it's hovered (0 when absent)
      attribute float glow;
      varying float vGlow;
      void main() {
        vGlow = glow;
        vec4 transformedNormal = vec4(normal, 0.);
        vec4 transformedPosition = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          transformedNormal = instanceMatrix * transformedNormal;
          transformedPosition = instanceMatrix * transformedPosition;
        #endif
        worldNormal = normalize( modelViewMatrix * transformedNormal).xyz;
        viewDirection = normalize((modelMatrix * vec4( position, 1.0)).xyz - cameraPosition);
        gl_Position = projectionMatrix * modelViewMatrix * transformedPosition;
      }`,
      fragmentShader: `uniform sampler2D envMap;
      uniform sampler2D backfaceMap;
      uniform vec2 resolution;
      varying vec3 worldNormal;
      varying vec3 viewDirection;
      varying float vGlow;
      float lobe(vec3 r, vec3 dir, float sharpness) {
        return pow(max(dot(r, normalize(dir)), 0.0), sharpness);
      }
      // the nav logo's look: a bright rim, white highlights and orange and crimson glints
      vec3 luminate(vec3 n) {
        vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
        float rim = pow(1.0 - abs(n.z), 2.5);
        float white = lobe(r, vec3(0.0, 1.0, 0.35), 10.0) * 1.4 + lobe(r, vec3(-0.6, 0.3, 0.75), 40.0) * 2.0;
        return vec3(1.0) * (white + rim * 1.1)
          + vec3(0.98, 0.49, 0.34) * lobe(r, vec3(1.0, -0.15, 0.3), 18.0) * 0.7
          + vec3(0.83, 0.03, 0.29) * lobe(r, vec3(-1.0, -0.3, -0.1), 18.0) * 0.7;
      }
      float fresnelFunc(vec3 viewDirection, vec3 worldNormal) {
        return pow(1.05 + dot(viewDirection, worldNormal), 100.0);
      }
      void main() {
        vec2 uv = gl_FragCoord.xy / resolution;
        vec3 normal = worldNormal * (1.0 - 0.7) - texture2D(backfaceMap, uv).rgb * 0.7;
        vec4 color = texture2D(envMap, uv += refract(viewDirection, normal, 1.0/1.5).xy);
        vec3 glass = mix(color.rgb, vec3(0.4), fresnelFunc(viewDirection, normal));
        gl_FragColor = vec4(glass + luminate(normalize(worldNormal)) * vGlow, 1.0);
      }`,
      uniforms: {
        envMap: { value: options.envMap },
        backfaceMap: { value: options.backfaceMap },
        resolution: { value: options.resolution },
      },
    });
  }
}
