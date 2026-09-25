"use client";

import { CSSProperties } from "react";
import { useThemeKey } from "@/lib/tokens";

const PETAL_COUNT = 10;

const petals: CSSProperties[] = Array.from({ length: PETAL_COUNT }, (_, i) => ({
  left: `${(i * 97) % 100}%`,
  animationDuration: `${9 + (i % 5) * 2}s`,
  animationDelay: `${-i * 2.3}s`,
  width: `${9 + (i % 4) * 3}px`,
  height: `${9 + (i % 4) * 3}px`,
  ["--sway" as string]: `${(i % 2 === 0 ? 1 : -1) * (40 + (i % 5) * 20)}px`,
}));

/** Decorative falling sakura petals — only rendered in the sakura-blossom theme. */
export function PetalLayer() {
  const theme = useThemeKey();
  if (theme !== "sakura-blossom") return null;

  return (
    <div className="petal-layer" aria-hidden="true">
      {petals.map((style, i) => (
        <span key={i} className="petal" style={style} />
      ))}
    </div>
  );
}
