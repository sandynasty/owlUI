"use client";

import { useState } from "react";
import { CylinderCarousel } from "@/components/motion/cylinder-carousel";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";

const slides = [
  ["01", "#f1f5f8", "#c6cfd4"],
  ["02", "#c6cfd4", "#36494d"],
  ["03", "#c6cfd4", "#c6cfd4"],
  ["04", "#f1f5f8", "#c6cfd4"],
  ["05", "#c6cfd4", "#36494d"],
  ["06", "#f1f5f8", "#c6cfd4"],
  ["07", "#c6cfd4", "#c6cfd4"],
  ["08", "#c6cfd4", "#36494d"],
];

export function CylinderCarouselPreview() {
  const [variant, setVariant] = useState<"concave" | "convex">("concave");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <Tabs value={variant} onValueChange={setVariant} variant="segment">
        <TabsList>
          <TabsTrigger value="concave">Concave</TabsTrigger>
          <TabsTrigger value="convex">Convex</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="beui-cylinder-frame">
        <CylinderCarousel variant={variant} itemSize={184} height={244}>
          {slides.map(([label, light, shade]) => (
            <div
              key={label}
              className="beui-cylinder-slide"
              style={{ background: `linear-gradient(145deg, ${light}, ${shade})` }}
            >
              {label}
            </div>
          ))}
        </CylinderCarousel>
      </div>
      <p className="text-xs text-muted-foreground">
        Drag, scroll or use the arrow keys to move the carousel.
      </p>
    </div>
  );
}
