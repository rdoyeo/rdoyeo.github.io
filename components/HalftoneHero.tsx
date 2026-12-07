'use client';

/**
 * The home page's hero: `children` over a photo redrawn as a colour halftone of diamonds, each
 * sized by the photo's brightness under it and coloured by it, fine at the left and coarse at
 * the right. The diamonds ripple slowly, swell around the pointer, and shrink away as the hero
 * scrolls off; the bottom fades into the ground, where the text sits. Plain WebGL, drawn only while the hero is on screen.
 * Without WebGL the hero is just the dark ground.
 */

import { useEffect, useRef, type ReactNode } from 'react';

const vertexShader = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const fragmentShader = `
precision highp float;
uniform sampler2D tex;
uniform vec2 size;       // the canvas, in device pixels
uniform float imgAspect;
uniform float minCell;   // diamond spacing at the left edge, in device pixels
uniform float maxCell;   // … and at the right edge
uniform float time;
uniform vec2 pointer;    // in gl_FragCoord space; far away when there's none
uniform float scrolled;  // 0 at the top, 1 once the hero has scrolled away
uniform vec3 ground;
uniform float ratio;     // device pixels per CSS pixel

// the photo, cropped to cover the canvas
vec2 cover(vec2 px) {
  vec2 uv = px / size;
  float a = size.x / size.y;
  if (a > imgAspect) { float s = imgAspect / a; uv.y = uv.y * s + (1.0 - s) * 0.5; }
  else { float s = a / imgAspect; uv.x = uv.x * s + (1.0 - s) * 0.5; }
  return uv;
}

// Columns widen geometrically, cell(x) = minCell * e^(kx), from minCell at the left to maxCell
// at the right. Column n starts where u(x), the integral of 1 / cell, reaches n; each column is
// cut into square cells as tall as it is wide, so the rows drift and curve across the screen.
float k;
float toU(float x) { return (1.0 - exp(-k * x)) / (k * minCell); }
float toX(float u) { return -log(1.0 - u * k * minCell) / k; }

void main() {
  vec2 px = gl_FragCoord.xy;
  k = log(maxCell / minCell) / size.x;
  float column = floor(toU(px.x));
  float x0 = toX(column), x1 = toX(column + 1.0);
  float w = x1 - x0;
  vec2 centre = vec2((x0 + x1) * 0.5, (floor(px.y / w) + 0.5) * w);
  vec3 col = texture2D(tex, cover(centre)).rgb;
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));

  float d = length(centre - pointer);
  float reach = 0.15 * max(size.x, size.y);
  float lens = exp(-d * d / (2.0 * reach * reach));
  float wave = 1.0 + 0.1 * sin(time * 1.2 + (centre.x - centre.y) * 0.04);
  float r = w * 0.5 * (0.3 + 0.9 * sqrt(lum)) * (1.0 + 0.4 * lens) * wave * (1.0 - 0.7 * scrolled);

  // a diamond: the points within r of the centre, measured |dx| + |dy|
  vec2 o = abs(px - centre);
  float ink = smoothstep(r + 0.7, r - 0.7, o.x + o.y);
  // fade into the ground at the bottom, and dim under the menu bar at the top so it stays legible
  float fade = smoothstep(0.0, 0.6, px.y / size.y) * (1.0 - 0.65 * smoothstep(size.y - 150.0 * ratio, size.y, px.y));
  gl_FragColor = vec4(mix(ground, pow(col, vec3(0.9)) * 1.2, ink * fade), 1.0);
}`;

const GROUND = [0, 0, 0]; // the page's ground, #000
const FAR = -1e5;

function compile(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export default function HalftoneHero({ image, className = '', children }: { image: string; className?: string; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = section.current!;
    const canvas = canvasRef.current!;
    const gl = canvas.getContext('webgl', { antialias: false });
    const program = gl && compile(gl);
    if (!gl || !program) return;
    gl.useProgram(program);

    const corners = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'corner');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(program, name);
    gl.uniform3fv(u('ground'), GROUND);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = [FAR, FAR];
    let ratio = 1;
    let loaded = false;
    let visible = true;
    let frame = 0;

    const draw = (ms: number) => {
      frame = 0;
      if (!loaded || !visible) return;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * ratio);
      const h = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      const box = root.getBoundingClientRect();
      gl.uniform2f(u('size'), w, h);
      gl.uniform1f(u('minCell'), 5 * ratio);
      gl.uniform1f(u('maxCell'), 28 * ratio);
      gl.uniform1f(u('ratio'), ratio);
      gl.uniform1f(u('time'), still ? 0 : ms / 1000);
      gl.uniform2f(u('pointer'), pointer[0], pointer[1]);
      gl.uniform1f(u('scrolled'), Math.min(1, Math.max(0, -box.top / box.height)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!still) frame = requestAnimationFrame(draw);
    };
    // with reduced motion there's no loop: redraw only when something changes
    const redraw = () => { if (!frame) frame = requestAnimationFrame(draw); };

    const photo = new Image();
    photo.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1f(u('imgAspect'), photo.width / photo.height);
      loaded = true;
      redraw();
    };
    photo.src = image;

    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer[0] = (e.clientX - box.left) * ratio;
      pointer[1] = (box.bottom - e.clientY) * ratio;
      redraw();
    };
    const leave = () => { pointer[0] = pointer[1] = FAR; redraw(); };
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', redraw, { passive: true });
    window.addEventListener('resize', redraw);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; redraw(); });
    seen.observe(root);

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', redraw);
      window.removeEventListener('resize', redraw);
      photo.onload = null;
    };
  }, [image]);

  return (
    <section ref={section} className={`relative isolate overflow-hidden bg-[var(--ground)] ${className}`}>
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 -z-10 block h-full w-full" />
      {children}
    </section>
  );
}
