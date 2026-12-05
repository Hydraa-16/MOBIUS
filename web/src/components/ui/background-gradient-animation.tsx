import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import "@/styles/gradient-bg.css";

/**
 * Drifting colour blobs behind every page, ported from the Aceternity "background gradient animation"
 * into plain CSS (this project has no Tailwind). Colours are "r, g, b" strings; a film-grain layer sits on top.
 * Under reduced motion the blobs hold still.
 */
export function BackgroundGradientAnimation({
  start,
  end,
  colors,
  pointer,
  size = "80%",
  blend = "hard-light",
  grain = 0.18,
  grainBlend = "multiply",
  interactive = true,
  className,
  children,
}: {
  start: string;
  end: string;
  colors: [string, string, string, string, string];
  pointer: string;
  size?: string;
  blend?: string;
  grain?: number;
  grainBlend?: string;
  interactive?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const blob = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!interactive) return;
    let cx = 0, cy = 0, tx = 0, ty = 0, raf = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX - window.innerWidth / 2;
      ty = e.clientY - window.innerHeight / 2;
    };
    const tick = () => {
      cx += (tx - cx) / 20;
      cy += (ty - cy) / 20;
      if (blob.current) blob.current.style.transform = `translate(${Math.round(cx)}px, ${Math.round(cy)}px)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [interactive]);

  const vars = {
    "--gbg-start": start,
    "--gbg-end": end,
    "--gbg-1": colors[0],
    "--gbg-2": colors[1],
    "--gbg-3": colors[2],
    "--gbg-4": colors[3],
    "--gbg-5": colors[4],
    "--gbg-pointer": pointer,
    "--gbg-size": size,
    "--gbg-blend": blend,
    "--gbg-grain": grain,
    "--gbg-grain-blend": grainBlend,
  } as CSSProperties;

  return (
    <div className={cn("gbg", className)} style={vars} aria-hidden="true">
      <svg className="gbg-defs" width="0" height="0">
        <defs>
          <filter id="gbg-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8" result="goo" />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>
      <div className="gbg-blobs">
        <div className="gbg-b gbg-b1" />
        <div className="gbg-b gbg-b2" />
        <div className="gbg-b gbg-b3" />
        <div className="gbg-b gbg-b4" />
        <div className="gbg-b gbg-b5" />
        {interactive && <div ref={blob} className="gbg-b gbg-pointer" />}
      </div>
      <div className="gbg-grain" />
      {children}
    </div>
  );
}
