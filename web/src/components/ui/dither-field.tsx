import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import "@/styles/gradient-bg.css";

/*
  DitherField: the site's ground. Five soft colour bubbles drift on the paths of the gradient-animation
  background (two sway, three orbit) and a sixth follows the pointer; the field is then drawn as an
  ordered Bayer dither in a few theme tones, with film grain over it, so the whole site shares the
  hero's printed-dot look.

  The canvas holds one pixel per dither cell and is scaled up with `image-rendering: pixelated`,
  so a frame costs very little. It pauses when the tab is hidden, draws a single still frame under
  reduced motion, and reports `onUnsupported` when WebGL is missing so a CSS fallback can take over.
*/

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
uniform vec2 res;
uniform float t;
uniform vec3 bg;
uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform vec3 c4; uniform vec3 cp;
uniform vec2 mouse;     // 0..1, y up
uniform float presence; // pointer bubble strength
uniform float amount;   // how far the darkest dot moves from the ground
uniform float radius;

float bayer4(vec2 a) {
  vec2 b = mod(floor(a), 4.0);
  int i = int(b.x + b.y * 4.0);
  // 4x4 Bayer matrix
  float m[16];
  m[0]=0.0; m[1]=8.0; m[2]=2.0; m[3]=10.0;
  m[4]=12.0; m[5]=4.0; m[6]=14.0; m[7]=6.0;
  m[8]=3.0; m[9]=11.0; m[10]=1.0; m[11]=9.0;
  m[12]=15.0; m[13]=7.0; m[14]=13.0; m[15]=5.0;
  float v = 0.0;
  for (int k = 0; k < 16; k++) { if (k == i) v = m[k]; }
  return (v + 0.5) / 16.0;
}

float blob(vec2 uv, vec2 c, float r) {
  vec2 d = uv - c;
  return exp(-dot(d, d) / (2.0 * r * r));
}

void main() {
  float ar = res.x / res.y;
  vec2 uv = gl_FragCoord.xy / res;
  vec2 q = vec2(uv.x * ar, uv.y);
  vec2 C = vec2(0.5 * ar, 0.5);
  float tau = 6.2831853;

  vec2 p0 = C + vec2(0.0, 0.32 * sin(tau * t / 30.0));
  vec2 p1 = C + vec2(-0.28 * ar, 0.0) * 0.6 + 0.3 * vec2(cos(-tau * t / 20.0), sin(-tau * t / 20.0));
  vec2 p2 = C + vec2(0.28 * ar, 0.0) * 0.6 + 0.3 * vec2(cos(tau * t / 40.0 + 3.1), sin(tau * t / 40.0 + 3.1));
  vec2 p3 = C + vec2(0.42 * ar * sin(tau * t / 40.0), 0.08 * sin(tau * t / 40.0));
  vec2 p4 = vec2(0.25 * ar, 0.7) + 0.35 * vec2(cos(tau * t / 20.0), sin(tau * t / 20.0));
  vec2 pm = vec2(mouse.x * ar, mouse.y);

  float r = radius;
  float w0 = blob(q, p0, r);
  float w1 = blob(q, p1, r * 0.9);
  float w2 = blob(q, p2, r * 1.1);
  float w3 = blob(q, p3, r * 0.8) * 0.7;
  float w4 = blob(q, p4, r * 0.85);
  float wm = blob(q, pm, r * 0.6) * presence * 0.8;

  float W = w0 + w1 + w2 + w3 + w4 + wm;
  vec3 col = (c0 * w0 + c1 * w1 + c2 * w2 + c3 * w3 + c4 * w4 + cp * wm) / max(W, 0.0001);
  float s = clamp(W * 0.85, 0.0, 1.0);

  // three dithered steps between ground and bubble colour
  float lv = s * 3.0;
  float k = floor(lv);
  float level = k + step(bayer4(gl_FragCoord.xy), fract(lv));
  vec3 outc = mix(bg, col, (level / 3.0) * amount);
  gl_FragColor = vec4(outc, 1.0);
}`;

function rgb(c: string): [number, number, number] {
  const p = c.split(",").map((x) => Number(x.trim()) / 255);
  return [p[0] ?? 0, p[1] ?? 0, p[2] ?? 0];
}

export type DitherFieldProps = {
  /** Ground colour, "r, g, b". */
  ground: string;
  /** Five bubble colours, "r, g, b". */
  colors: [string, string, string, string, string];
  pointer: string;
  /** Dither cell in CSS px. */
  cell?: number;
  /** 0..1: how strongly the dots tint the ground. */
  amount?: number;
  /** Bubble radius as a share of the viewport height. */
  radius?: number;
  /** Seconds of animation per real second. */
  speed?: number;
  grain?: number;
  grainBlend?: string;
  className?: string;
  onUnsupported?: () => void;
};

export function DitherField({ ground, colors, pointer, cell = 4, amount = 0.8, radius = 0.26, speed = 1, grain = 0.25, grainBlend = "multiply", className, onUnsupported }: DitherFieldProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ ground, colors, pointer, cell, amount, radius, speed });
  live.current = { ground, colors, pointer, cell, amount, radius, speed };
  const [ready, setReady] = useState(false);
  const redraw = useRef<() => void>(() => {});
  // Repaint on theme or prop changes, which matters when motion is reduced and no loop is running.
  useEffect(() => {
    redraw.current();
  }, [ground, colors, pointer, amount, radius]);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false });
    if (!gl) return onUnsupported?.();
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
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return onUnsupported?.();
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = Object.fromEntries(["res", "t", "bg", "c0", "c1", "c2", "c3", "c4", "cp", "mouse", "presence", "amount", "radius"].map((n) => [n, u(n)]));

    const still = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resize = () => {
      const c = Math.max(1, live.current.cell);
      const w = Math.max(1, Math.ceil(window.innerWidth / c));
      const h = Math.max(1, Math.ceil(window.innerHeight / c));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    resize();
    window.addEventListener("resize", resize);

    let mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5, presence = 0, on = false;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth;
      ty = 1 - e.clientY / window.innerHeight;
      on = true;
    };
    const onLeave = () => (on = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    let clock = 0;
    let last = performance.now();
    const draw = () => {
      const L = live.current;
      const cs = L.colors.map(rgb);
      gl.uniform2f(U.res, cv.width, cv.height);
      gl.uniform1f(U.t, clock);
      gl.uniform3fv(U.bg, rgb(L.ground));
      cs.forEach((c, i) => gl.uniform3fv(U[`c${i}`], c));
      gl.uniform3fv(U.cp, rgb(L.pointer));
      gl.uniform2f(U.mouse, mx, my);
      gl.uniform1f(U.presence, presence);
      gl.uniform1f(U.amount, L.amount);
      gl.uniform1f(U.radius, L.radius);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    // Start part-way through the loops so the first frame is already composed.
    clock = 7;
    draw();
    setReady(true);

    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (document.hidden) return;
      clock += dt * live.current.speed;
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      presence += ((on ? 1 : 0) - presence) * 0.04;
      draw();
    };
    if (!still) raf = requestAnimationFrame(loop);
    redraw.current = draw;

    return () => {
      cancelAnimationFrame(raf);
      redraw.current = () => {};
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={cn("gbg dfield", className)}
      style={{ background: `rgb(${ground})`, "--gbg-grain": grain, "--gbg-grain-blend": grainBlend } as CSSProperties}
      aria-hidden="true"
    >
      <canvas ref={canvas} className="dfield-canvas" data-ready={ready || undefined} />
      <div className="gbg-grain" />
    </div>
  );
}
