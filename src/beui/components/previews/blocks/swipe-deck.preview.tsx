import media0 from "@/fixtures/lake.jpg?inline";
import media3 from "@/fixtures/hills.jpg?inline";
import media1 from "@/fixtures/studio.jpg?inline";
import media2 from "@/fixtures/facade.jpg?inline";
"use client";

import { SwipeDeck, type SwipeDeckItem } from "@/components/motion/swipe-deck";

type Stay = SwipeDeckItem & {
  place: string;
  price: string;
  image: string;
  alt: string;
};

const stays: Stay[] = [
  {
    id: "lake-cabin",
    label: "Lake Cabin",
    place: "Lofoten, Norway",
    price: "$180 night",
    image:
      media0,
    alt: "A lakeside cabin beneath mountains, reflected in the water",
  },
  {
    id: "studio-loft",
    label: "Studio Loft",
    place: "Lisbon, Portugal",
    price: "$95 night",
    image:
      media1,
    alt: "Bright open-plan studio with long desks and plants",
  },
  {
    id: "concrete-house",
    label: "Concrete House",
    place: "Valencia, Spain",
    price: "$240 night",
    image:
      media2,
    alt: "Sculptural architecture",
  },
  {
    id: "valley-retreat",
    label: "Valley Retreat",
    place: "Dolomites, Italy",
    price: "$160 night",
    image:
      media3,
    alt: "Open landscape",
  },
];

export function SwipeDeckPreview() {
  return (
    <SwipeDeck
      items={stays}
      sound
      renderCard={(stay) => (
        <div className="relative size-full">
          <img
            src={stay.image}
            alt={stay.alt}
            draggable={false}
            className="size-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10 text-white">
            <p className="font-semibold text-sm">{stay.label}</p>
            <p className="text-xs text-white/80">
              {stay.place} · {stay.price}
            </p>
          </div>
        </div>
      )}
    />
  );
}
