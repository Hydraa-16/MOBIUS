import { useEffect, useMemo, useState, type ImgHTMLAttributes } from "react";
import { Icon } from "./Icon";
import { carImageProvider, carImageSources, type CarImageProvider, type CarQuery } from "../lib/carImages";

/**
 * A vehicle picture from the configured providers (see lib/carImages): tries each source in turn and
 * ends on the bundled photograph, then on a plain car glyph. `data-provider` says which one rendered.
 */
export function CarImage({
  query,
  alt,
  className,
  onProvider,
  ...img
}: { query: CarQuery; alt: string; className?: string; onProvider?: (p: CarImageProvider | null) => void } & Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">) {
  const sources = useMemo(() => carImageSources(query), [query.make, query.model, query.year, query.powertrain, query.view, query.tile]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [sources]);
  useEffect(() => {
    if (i >= sources.length) onProvider?.(null);
  }, [i, sources.length]); // eslint-disable-line react-hooks/exhaustive-deps
  if (i >= sources.length)
    return (
      <span className={`vehicle-photo-fallback ${className ?? ""}`} aria-hidden="true">
        <Icon name="CAR" />
      </span>
    );
  const src = sources[i];
  return <img {...img} className={className} src={src} alt={alt} data-provider={carImageProvider(src)} onLoad={() => onProvider?.(carImageProvider(src))} onError={() => setI((n) => n + 1)} />;
}
