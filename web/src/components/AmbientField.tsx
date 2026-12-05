import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Velaris from "@/components/ui/velaris";

/** Muted fields: tints of the page ground, never saturated. Light leans sage, mist and sand; dark stays near black. */
const FIELDS: Record<"light" | "dark", { bg: string; colors: string[]; grain: number }> = {
  light: { bg: "#eef0ed", colors: ["#d9e5d6", "#cbdccf", "#e5e0d0", "#d3dde3"], grain: 0.25 },
  dark: { bg: "#0b0c0c", colors: ["#132019", "#18291f", "#131b23", "#0f1512"], grain: 0.35 },
};

function useTheme(): "light" | "dark" {
  const read = (): "light" | "dark" => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
  const [theme, setTheme] = useState(read);
  useEffect(() => {
    const mo = new MutationObserver(() => setTheme(read()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return theme;
}

/** The living ground behind every page: one WebGL gradient, quicker on the public site than in the app. */
export function AmbientField() {
  const theme = useTheme();
  const { pathname } = useLocation();
  const publicSite = !pathname.startsWith("/app");
  const f = FIELDS[theme];
  return <Velaris className="ambient-field" height="100vh" bg={f.bg} colors={f.colors} grain={f.grain} speed={publicSite ? 3.4 : 1.8} />;
}
