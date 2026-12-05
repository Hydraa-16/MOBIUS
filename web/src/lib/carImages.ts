/*
  Car images, in order of preference:
    1. CarImages API (carimagesapi.com): the primary provider. Needs VITE_CARIMAGES_API_KEY. The key travels
       in the URL, so use a domain-locked key (paid plans); the free tier adds a watermark and serves WebP.
    2. carimage.dev: the backup. Its key must stay server-side (Bearer header), so the browser asks a proxy
       at VITE_CARIMAGE_DEV_PROXY (default /carimage-dev when the dev server has CARIMAGE_DEV_KEY set).
    3. The bundled CC-licensed photograph, so the page still works offline and with no keys at all.
  Nothing here is fetched until an <img> asks for it, and every failure falls through to the next source.
*/
import { VEHICLE_PHOTOS } from "../data/vehiclePhotos";

export type CarView = "front34" | "side" | "rear34" | "front";

export interface CarQuery {
  make: string;
  model: string;
  year?: number | null;
  powertrain: string;
  view?: CarView;
  /** Use the graded 16:9 local tile instead of the full photo as the last resort. */
  tile?: boolean;
}

/** carimage.dev names the three-quarter views differently. */
const DEV_VIEW: Record<CarView, string> = { front34: "front-3-4", side: "side", rear34: "rear-3-4", front: "front" };

/** "Nexon.ev" → "Nexon EV": providers match on the common model name. */
export function providerModel(model: string): string {
  return model.replace(/\.ev$/i, " EV").replace(/\s+/g, " ").trim();
}

export function carImageSources(q: CarQuery, env: Partial<Record<string, string | boolean | undefined>> = import.meta.env): string[] {
  const out: string[] = [];
  const view = q.view ?? "front34";
  const model = providerModel(q.model);
  const key = env.VITE_CARIMAGES_API_KEY;
  if (typeof key === "string" && key) {
    const p = new URLSearchParams({ make: q.make, model, view, key });
    if (q.year) p.set("year", String(q.year));
    out.push(`https://carimagesapi.com/image?${p}`);
  }
  const proxy = env.VITE_CARIMAGE_DEV_PROXY;
  if (typeof proxy === "string" && proxy) {
    const p = new URLSearchParams({ make: q.make.toLowerCase(), model: model.toLowerCase(), view: DEV_VIEW[view] });
    if (q.year) p.set("year", String(q.year));
    out.push(`${proxy}?${p}`);
  }
  const local = VEHICLE_PHOTOS[q.powertrain];
  if (local) out.push(q.tile ? local.tile : local.src);
  return out;
}

/** Which provider a source URL belongs to, for the credit line. */
export function carImageProvider(src: string): "carimagesapi" | "carimage.dev" | "local" {
  if (src.startsWith("https://carimagesapi.com/")) return "carimagesapi";
  if (!src.startsWith("/vehicles/")) return "carimage.dev";
  return "local";
}
