import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/*
  DitherImage: a photograph redrawn as an ordered (Bayer 8×8) dither in a fixed palette.
  The image drifts under a slow wave and brightens where the cursor passes, then settles.
  Plain WebGL, no three.js. Without WebGL it shows the photo with a duotone CSS filter;
  under reduced motion it draws a single still frame.
*/

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main() {
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D img;
uniform vec2 res;      // canvas size in device px
uniform vec2 imgSize;  // image size in px
uniform float px;      // dither cell size in device px
uniform float t;
uniform vec2 mouse;    // device px, y up; -1 when away
uniform float heat;    // 0..1, how recently the cursor moved
uniform float presence; // 0..1, eases in while the cursor is over the image
uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3;
uniform float contrast;
uniform float lift;
uniform float invert;
uniform float clearLevel; // palette index drawn transparent (-1: none)
uniform float steps;      // tonal steps between darkest and lightest

float bayer8(vec2 a) {
  // 8×8 Bayer from three nested 2×2 steps
  vec2 b = floor(mod(a, 8.0));
  float v = 0.0;
  float s = 1.0;
  for (int i = 0; i < 3; i++) {
    vec2 c = mod(floor(b / s), 2.0);
    v = v * 4.0 + (c.x * 2.0 + c.y * 3.0 - 4.0 * c.x * c.y);
    s *= 2.0;
  }
  return (v + 0.5) / 64.0;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 cell = floor(frag / px) * px + px * 0.5;
  vec2 uv = cell / res;

  // object-fit: cover
  float ra = res.x / res.y;
  float ia = imgSize.x / imgSize.y;
  vec2 scale = ra > ia ? vec2(1.0, ia / ra) : vec2(ra / ia, 1.0);
  vec2 iuv = (uv - 0.5) * scale + 0.5;

  // a slow heat-haze drift
  iuv.x += sin(iuv.y * 9.0 + t * 0.6) * 0.0012;
  iuv.y += cos(iuv.x * 7.0 + t * 0.45) * 0.001;

  // the cursor pushes the picture outward a little
  vec2 d = cell - mouse;
  float r = length(d);
  float near = presence * exp(-r * r / (2.0 * pow(res.y * 0.16, 2.0)));
  iuv -= normalize(d + 0.0001) * near * heat * 0.012;

  vec3 col = texture2D(img, vec2(iuv.x, 1.0 - iuv.y)).rgb;
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  l = mix(l, 1.0 - l, invert);
  l = (l - 0.5) * contrast + 0.5 + lift;
  l += near * (0.18 + 0.12 * heat);
  // a soft travelling band of light
  l += 0.035 * sin((uv.x + uv.y) * 3.0 - t * 0.35);
  l = clamp(l, 0.0, 1.0);

  float th = bayer8(frag / px);
  float q = l * steps;
  float level = floor(q) + step(th, fract(q));
  float v = clamp(level / steps, 0.0, 1.0);
  // piecewise ramp through the four palette stops
  vec3 outc = v < 0.3333 ? mix(c0, c1, v * 3.0) : v < 0.6667 ? mix(c1, c2, (v - 0.3333) * 3.0) : mix(c2, c3, (v - 0.6667) * 3.0);
  float a = clearLevel >= 0.0 && abs(v * 3.0 - clearLevel) < 0.01 ? 0.0 : 1.0;
  gl_FragColor = vec4(outc, a);
}`;

function hex(c: string): [number, number, number] {
  const n = parseInt(c.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export type DitherPalette = [string, string, string, string];

export default function DitherImage({
  src,
  palette,
  pixel = 3,
  contrast = 1.25,
  lift = 0,
  invert = false,
  clear,
  steps = 5,
  className,
  style,
}: {
  src: string;
  /** Darkest to lightest. */
  palette: DitherPalette;
  /** Cell size in CSS px. */
  pixel?: number;
  contrast?: number;
  lift?: number;
  /** Map dark areas to the light end of the palette (a negative print), for light grounds. */
  invert?: boolean;
  /** Palette index to leave transparent, so whatever is behind shows through (e.g. the page ground). */
  clear?: 0 | 1 | 2 | 3;
  /** Tonal steps from darkest to lightest; more steps keep the picture legible. */
  steps?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<HTMLImageElement>(null);
  const live = useRef({ palette, pixel, contrast, lift, invert, clear, steps });
  live.current = { palette, pixel, contrast, lift, invert, clear, steps };
  const redraw = useRef<() => void>(() => {});
  // Theme swaps change the palette; repaint even when no animation loop runs.
  useEffect(() => {
    redraw.current();
  }, [palette, invert, contrast, lift, clear]);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) {
      cv.style.display = "none";
      if (fallback.current) fallback.current.style.display = "block";
      return;
    }
    const still = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sh = (type: number, code: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      cv.style.display = "none";
      if (fallback.current) fallback.current.style.display = "block";
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = {
      res: u("res"), imgSize: u("imgSize"), px: u("px"), t: u("t"), mouse: u("mouse"), heat: u("heat"), presence: u("presence"),
      c0: u("c0"), c1: u("c1"), c2: u("c2"), c3: u("c3"), contrast: u("contrast"), lift: u("lift"), invert: u("invert"), clearLevel: u("clearLevel"), steps: u("steps"),
    };

    const tex = gl.createTexture();
    let imgW = 1, imgH = 1, ready = false;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      imgW = img.naturalWidth;
      imgH = img.naturalHeight;
      ready = true;
      cv.dataset.ready = "true";
      if (still) draw(0);
    };
    img.src = src;

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(cv.clientWidth * dpr));
      const h = Math.max(1, Math.round(cv.clientHeight * dpr));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        gl.viewport(0, 0, w, h);
      }
      if (still && ready) draw(0);
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(cv);
    resize();

    // cursor, eased
    let mx = -1, my = -1, tx = -1, ty = -1, heat = 0, presence = 0, lastMove = 0;
    const host = cv.parentElement ?? cv;
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      tx = (e.clientX - r.left) * dpr;
      ty = (r.height - (e.clientY - r.top)) * dpr;
      if (mx < 0) { mx = tx; my = ty; }
      lastMove = performance.now();
    };
    const onLeave = () => { tx = -1; ty = -1; };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    const draw = (time: number) => {
      if (!ready) return;
      const L = live.current;
      const cols = L.palette.map(hex);
      gl.uniform2f(U.res, cv.width, cv.height);
      gl.uniform2f(U.imgSize, imgW, imgH);
      gl.uniform1f(U.px, Math.max(1, Math.round(L.pixel * dpr)));
      gl.uniform1f(U.t, time / 1000);
      gl.uniform2f(U.mouse, mx, my);
      gl.uniform1f(U.heat, heat);
      gl.uniform1f(U.presence, presence);
      gl.uniform3fv(U.c0, cols[0]);
      gl.uniform3fv(U.c1, cols[1]);
      gl.uniform3fv(U.c2, cols[2]);
      gl.uniform3fv(U.c3, cols[3]);
      gl.uniform1f(U.contrast, L.contrast);
      gl.uniform1f(U.lift, L.lift);
      gl.uniform1f(U.invert, L.invert ? 1 : 0);
      gl.uniform1f(U.clearLevel, L.clear ?? -1);
      gl.uniform1f(U.steps, L.steps);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    redraw.current = () => draw(performance.now());
    let raf = 0;
    let visible = true;
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([e]) => (visible = e.isIntersecting)) : null;
    io?.observe(cv);
    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      if (tx >= 0) {
        mx += (tx - mx) * 0.12;
        my += (ty - my) * 0.12;
      }
      presence += ((tx >= 0 ? 1 : 0) - presence) * 0.06;
      const since = performance.now() - lastMove;
      heat += ((since < 120 ? 1 : 0) - heat) * 0.05;
      if (tx < 0) heat *= 0.94;
      draw(time);
    };
    if (!still) raf = requestAnimationFrame(loop);

    return () => {
      redraw.current = () => {};
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [src]);

  return (
    <div className={cn("dither", className)} style={style} aria-hidden="true">
      <canvas ref={canvas} className="dither-canvas" />
      <img ref={fallback} className="dither-fallback" src={src} alt="" style={{ display: "none" }} />
    </div>
  );
}
