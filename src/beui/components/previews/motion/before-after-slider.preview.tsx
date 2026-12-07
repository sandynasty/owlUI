import media0 from "@/fixtures/lake.jpg?inline";
"use client";

import { BeforeAfterSlider } from "@/components/motion/before-after-slider";

const PHOTO =
  media0;

export function BeforeAfterSliderPreview() {
  return (
    <div className="mx-auto w-full max-w-xl min-w-0 px-4 py-6">
      <BeforeAfterSlider
        before={
          <img
            src={PHOTO}
            alt="Lake house at dawn, unedited"
            draggable={false}
            className="h-full w-full object-cover brightness-90 contrast-75 grayscale"
          />
        }
        after={
          <img
            src={PHOTO}
            alt="Lake house at dawn, color graded"
            draggable={false}
            className="h-full w-full object-cover"
          />
        }
      />
    </div>
  );
}
