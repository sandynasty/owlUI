"use client";

import { useReducedMotion } from "motion/react";
import type { ComponentType } from "react";
import { useEffect, useState } from "react";
import {
  ShaderBackground,
  type ShaderBackgroundProps,
  type ShaderBackgroundVariant,
} from "@/components/motion/shader-background";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";

const AUTOPLAY_MS = 2400;

const VARIANTS: {
  id: string;
  value: ShaderBackgroundVariant;
  label: string;
  props: Record<string, unknown>;
}[] = [
  {
    id: "mesh-gradient",
    value: "mesh-gradient",
    label: "Mesh",
    props: {
      colors: ["#c6e8ed", "#055193", "#fe3c40", "#c6e8ed"],
      distortion: 0.8,
      swirl: 0.3,
      speed: 0.4,
    },
  },
  {
    id: "grain-gradient",
    value: "grain-gradient",
    label: "Grain",
    props: {
      colors: ["#055193", "#c6e8ed", "#055193", "#055193"],
      colorBack: "#131414",
      softness: 0.6,
      speed: 0.5,
    },
  },
  {
    id: "grain-sunset",
    value: "grain-gradient",
    label: "Grain: Sunset",
    props: {
      colors: ["#fda26c", "#fe3c40", "#fda26c", "#055193"],
      colorBack: "#9d232c",
      softness: 0.7,
      speed: 0.4,
    },
  },
  {
    id: "grain-pastel",
    value: "grain-gradient",
    label: "Grain: Pastel",
    props: {
      colors: ["#fe3c40", "#c6e8ed", "#faf8ed", "#c6e8ed"],
      colorBack: "#ffffff",
      softness: 0.85,
      speed: 0.3,
    },
  },
  {
    id: "mesh-aurora",
    value: "mesh-gradient",
    label: "Mesh: Aurora",
    props: {
      colors: ["#11a96a", "#055193", "#055193", "#253e5c"],
      distortion: 0.6,
      swirl: 0.5,
      speed: 0.3,
    },
  },
  {
    id: "mesh-citrus",
    value: "mesh-gradient",
    label: "Mesh: Citrus",
    props: {
      colors: ["#fda26c", "#fda26c", "#fda26c", "#fda26c"],
      distortion: 0.7,
      swirl: 0.4,
      speed: 0.5,
    },
  },
  {
    id: "warp",
    value: "warp",
    label: "Warp",
    props: {
      colors: ["#131414", "#c6e8ed", "#131414", "#055193"],
      speed: 0.4,
    },
  },
  {
    id: "waves",
    value: "waves",
    label: "Waves",
    props: { colorFront: "#fda26c", colorBack: "#131414" },
  },
  {
    id: "voronoi",
    value: "voronoi",
    label: "Voronoi",
    props: { colors: ["#fda26c", "#fda26c"], speed: 0.3 },
  },
  {
    id: "swirl",
    value: "swirl",
    label: "Swirl",
    props: {
      colorBack: "#253e5c",
      colors: ["#fe3c40", "#fe3c40", "#9d232c"],
      speed: 0.2,
    },
  },
  {
    id: "dot-orbit",
    value: "dot-orbit",
    label: "Orbit",
    props: {
      colors: ["#fda26c", "#fda26c", "#fe3c40"],
      colorBack: "#131414",
      speed: 0.6,
    },
  },
  {
    id: "dot-grid",
    value: "dot-grid",
    label: "Grid",
    props: {
      colorBack: "#131414",
      colorFill: "#ffffff",
      colorStroke: "#fda26c",
    },
  },
  {
    id: "smoke-ring",
    value: "smoke-ring",
    label: "Smoke",
    props: { colorBack: "#131414", colors: ["#ffffff"], speed: 0.3 },
  },
  {
    id: "static-radial-gradient",
    value: "static-radial-gradient",
    label: "Radial",
    props: { colorBack: "#131414", colors: ["#055193", "#055193", "#ffffff"] },
  },
  {
    id: "neuro-noise",
    value: "neuro-noise",
    label: "Neuro",
    props: {
      colorFront: "#ffffff",
      colorMid: "#c6e8ed",
      colorBack: "#131414",
      speed: 0.4,
    },
  },
  {
    id: "water",
    value: "water",
    label: "Water",
    props: { colorBack: "#c6cfd4", colorHighlight: "#ffffff", speed: 0.4 },
  },
  {
    id: "metaballs",
    value: "metaballs",
    label: "Metaballs",
    props: {
      colors: ["#c6e8ed", "#c6e8ed", "#131414"],
      colorBack: "#131414",
      speed: 0.5,
    },
  },
  {
    id: "god-rays",
    value: "god-rays",
    label: "Rays",
    props: {
      colors: ["#fda26c", "#fda26c"],
      colorBack: "#131414",
      speed: 0.4,
    },
  },
  {
    id: "spiral",
    value: "spiral",
    label: "Spiral",
    props: { colors: ["#055193", "#fe3c40", "#131414"], speed: 0.4 },
  },
  {
    id: "dithering",
    value: "dithering",
    label: "Dither",
    props: {
      colorBack: "#131414",
      colorFront: "#11a96a",
      speed: 0.4,
    },
  },
  {
    id: "pulsing-border",
    value: "pulsing-border",
    label: "Pulse",
    props: {
      colors: ["#055193", "#055193", "#c6e8ed"],
      colorBack: "#131414",
      speed: 0.5,
    },
  },
  {
    id: "color-panels",
    value: "color-panels",
    label: "Panels",
    props: { colors: ["#fe3c40", "#fda26c", "#055193", "#11a96a"], speed: 0.3 },
  },
  {
    id: "static-mesh-gradient",
    value: "static-mesh-gradient",
    label: "Static Mesh",
    props: { colors: ["#fda26c", "#fe3c40", "#055193", "#131414"] },
  },
  {
    id: "static-mesh-dusk",
    value: "static-mesh-gradient",
    label: "Static Mesh: Dusk",
    props: { colors: ["#253e5c", "#c6e8ed", "#fe3c40", "#253e5c"] },
  },
  {
    id: "radial-ember",
    value: "static-radial-gradient",
    label: "Radial: Ember",
    props: { colorBack: "#9d232c", colors: ["#fda26c", "#fda26c", "#9d232c"] },
  },
  {
    id: "simplex-noise",
    value: "simplex-noise",
    label: "Simplex",
    props: { colors: ["#c6e8ed", "#c6e8ed", "#131414"], speed: 0.4 },
  },
  {
    id: "perlin-noise",
    value: "perlin-noise",
    label: "Perlin",
    props: { colorFront: "#11a96a", colorBack: "#131414", speed: 0.3 },
  },
];

// Every variant carries a different prop shape; the switcher only ever spreads
// each entry's own preset, so the loose cast here is safe.
const Background = ShaderBackground as ComponentType<
  ShaderBackgroundProps & Record<string, unknown>
>;

export function ShaderBackgroundPreview() {
  const [active, setActive] = useState<string>(VARIANTS[0].id);
  const current = VARIANTS.find((v) => v.id === active) ?? VARIANTS[0];
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);

  // Cycles through variants on its own so the preview reads as alive at a
  // glance; pauses on hover/focus so picking a variant manually sticks.
  useEffect(() => {
    if (reduce || paused) return;
    const id = setInterval(() => {
      setActive((currentActive) => {
        const i = VARIANTS.findIndex((v) => v.id === currentActive);
        return VARIANTS[(i + 1) % VARIANTS.length].id;
      });
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [reduce, paused]);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: pause-on-hover for the autoplay timer, not a real control
    <div
      className="flex w-full max-w-2xl flex-col gap-5 p-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative h-80 w-full overflow-hidden rounded-2xl border border-border">
        <Background
          key={current.id}
          variant={current.value}
          className="absolute inset-0"
          {...current.props}
        />
      </div>
      <Tabs value={active} onValueChange={setActive}>
        <TabsList className="flex-wrap justify-center gap-2 rounded-3xl">
          {VARIANTS.map((v) => (
            <TabsTrigger
              key={v.id}
              value={v.id}
              className="px-4 py-2 text-sm"
            >
              {v.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}
