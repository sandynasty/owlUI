"use client";

import { useState } from "react";
import { Shuffle } from "lucide-react";
import { Button } from "@/components/motion/button";
import { BumpChart, BumpChartLegend, BumpChartPlot } from "@/components/charts/bump-chart";

const periods = ["Apr", "May", "Jun", "Jul", "Aug", "Sep"];
// Illustrative product rankings; replace these with your own period-by-period ranks.
const initialSeries = [
  { id: "studio", name: "Studio", ranks: [4, 3, 2, 3, 2, 1], color: "#055193" },
  { id: "canvas", name: "Canvas", ranks: [1, 1, 3, 2, 1, 2], color: "#055193" },
  { id: "layers", name: "Layers", ranks: [3, 2, 1, 1, 3, 3], color: "#fda26c" },
  { id: "orbit", name: "Orbit", ranks: [2, 4, 5, 4, 5, 4], color: "#11a96a" },
  { id: "frame", name: "Frame", ranks: [5, 5, 4, 5, 4, 5], color: "#fe3c40" },
];

export function BumpChartPreview() {
  const [series, setSeries] = useState(initialSeries);
  const shuffle = () => {
    // Each period is a permutation: exactly one product at each rank.
    const columns = periods.map(() => {
      const ranks = initialSeries.map((_, index) => index + 1);
      for (let i = ranks.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ranks[i], ranks[j]] = [ranks[j], ranks[i]];
      }
      return ranks;
    });
    setSeries((previous) =>
      previous.map((row, index) => ({ ...row, ranks: columns.map((ranks) => ranks[index]) })),
    );
  };
  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 px-2">
        <div>
          <h3 className="text-sm font-medium text-foreground">The leaderboard</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Five products. Six months. Every move.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={shuffle} className="shrink-0 gap-2">
          <Shuffle className="size-3.5" aria-hidden="true" />
          Shuffle rankings
        </Button>
      </div>
      <div className="beui-chart-scroll" role="region" aria-label="Scrollable product rankings" tabIndex={0}>
        <BumpChart
          series={series}
          periods={periods}
          label="Illustrative product rankings, April to September"
        >
          <BumpChartPlot />
          <BumpChartLegend />
        </BumpChart>
      </div>
      <p className="text-center text-[11px] text-muted-foreground">
        Inspect a dot for details · Select to pin a product
      </p>
    </div>
  );
}
