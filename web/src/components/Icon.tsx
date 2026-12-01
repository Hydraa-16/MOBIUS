// Restrained line-icon set (24px grid, 1.6 stroke). Icons support meaning, never decorate.
import type { SVGProps } from "react";

const P: Record<string, string> = {
  // vehicles
  "2W": "M5 17.5a2.5 2.5 0 1 0 0-.01M19 17.5a2.5 2.5 0 1 0 0-.01M7.5 17.5h7l2-6h-4M14.5 6h2l2.5 9M9 11.5h3.5",
  "3W": "M4 17a2 2 0 1 0 0-.01M18 17a2 2 0 1 0 0-.01M6 17h10M3 15V9.5C3 7.6 4.6 6 6.5 6H13l3 5h3.5a1.5 1.5 0 0 1 1.5 1.5V15M13 6v5H3",
  CAR: "M5 16.5a2 2 0 1 0 0-.01M19 16.5a2 2 0 1 0 0-.01M3 16v-3.2c0-.6.3-1.1.8-1.4L6 10l1.8-3.1c.3-.6 1-.9 1.6-.9h5.2c.7 0 1.3.3 1.6.9L18 10l2.2 1.4c.5.3.8.8.8 1.4V16M7 16.5h10M6 10h12",
  BUS: "M7 18.5a1.5 1.5 0 1 0 0-.01M17 18.5a1.5 1.5 0 1 0 0-.01M4 17V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11zM4 11h16M9 4v7M15 4v7",
  LGV: "M6.5 17.5a2 2 0 1 0 0-.01M17.5 17.5a2 2 0 1 0 0-.01M3 17V7h11v10M14 10h4l3 3.5V17M8.5 17h7",
  MHGV: "M6 18a2 2 0 1 0 0-.01M10 18a2 2 0 1 0 0-.01M18 18a2 2 0 1 0 0-.01M2 16V6h13v10M15 9h4l3 3.5V16M12 16h4",
  // stages
  materials: "M12 3 4 7.5v9L12 21l8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  components: "M7 7h10v10H7zM9.5 4v3M14.5 4v3M9.5 17v3M14.5 17v3M4 9.5h3M4 14.5h3M17 9.5h3M17 14.5h3",
  assembly: "M3 20V10l5 3V10l5 3V6l3-2 2 2v14zM3 20h18M16 4v2",
  distribution: "M6.5 17.5a2 2 0 1 0 0-.01M17.5 17.5a2 2 0 1 0 0-.01M3 17V7h11v10M14 10h4l3 3.5V17M8.5 17h7",
  use: "M13 3 5 14h6l-1 7 8-11h-6z",
  maintenance: "M14.7 6.3a4 4 0 0 0-5.4 5.1L4 16.7 7.3 20l5.3-5.3a4 4 0 0 0 5.1-5.4l-2.5 2.5-2.4-.6-.6-2.4z",
  end_of_life: "M7.5 8.5 10 4.4a2.3 2.3 0 0 1 4 0l1.5 2.6M16.5 6.5l-1 .5-.5-3M18.3 12l2.1 3.6a2.3 2.3 0 0 1-2 3.4h-3M15.4 16.5 15.4 19l2.6 1.4M9.5 19h-4a2.3 2.3 0 0 1-2-3.4L5 13M3.6 13.9l1.4-.9 2.1 1.9",
  // nav
  overview: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",
  assess: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4",
  database: "M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
  methodology: "M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z",
  compare: "M4 20V10M10 20V4M16 20v-7M21 20H3",
  reports: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  curator: "M12 3 4 6v6c0 4.4 3.4 8.3 8 9 4.6-.7 8-4.6 8-9V6zM8.5 12l2.5 2.5L15.5 10",
  // ui
  arrowRight: "M5 12h14M13 6l6 6-6 6",
  arrowLeft: "M19 12H5M11 6l-6 6 6 6",
  check: "M5 12.5 10 17 19 7",
  alert: "M12 4 2.5 20h19zM12 10v4.5M12 17.5v.01",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.5v.01",
  x: "M6 6l12 12M18 6 6 18",
  external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  play: "M7 4.5v15l12-7.5z",
  refresh: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  leaf: "M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7",
  layers: "M12 3 3 8l9 5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5",
  shield: "M12 3 4 6v6c0 4.4 3.4 8.3 8 9 4.6-.7 8-4.6 8-9V6z",
  bars: "M5 20v-6M10 20V9M15 20v-9M20 20V5",
  table: "M4 5h16v14H4zM4 10h16M4 15h16M10 5v14",
  chart: "M4 19h16M6 15l4-4 3 3 5-6",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
  chevron: "M6 9l6 6 6-6",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
};

export type IconName = keyof typeof P;

export function Icon({ name, ...rest }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d={P[name]} />
    </svg>
  );
}
