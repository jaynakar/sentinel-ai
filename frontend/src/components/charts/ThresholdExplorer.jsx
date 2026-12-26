import { useMemo, useState } from "react";
import LineChart from "./LineChart";
import { Card, SectionTitle, StatTile } from "../common/primitives";

export default function ThresholdExplorer({ sweep, chosenThreshold }) {
  const [threshold, setThreshold] = useState(
    chosenThreshold != null ? chosenThreshold : 0.2
  );

  const metricsAt = useMemo(() => {
    if (!sweep || sweep.length === 0) return null;
    // Find the sweep row closest to the selected threshold.
    let best = sweep[0];
    let bestDist = Math.abs(best.threshold - threshold);
    for (const row of sweep) {
      const d = Math.abs(row.threshold - threshold);
      if (d < bestDist) {
        bestDist = d;
        best = row;
      }
    }
    return best;
  }, [sweep, threshold]);

  if (!sweep || sweep.length === 0) {
    return (
      <Card className="p-5">
        <SectionTitle eyebrow="Tuning" title="Decision Threshold Explorer" />
        <p className="mt-4 text-sm text-mist">
          No threshold data available. Train a model to explore thresholds.
        </p>
      </Card>
    );
  }

  const series = [
    { name: "f1", color: "#22d3ee", points: sweep.map((s) => ({ x: s.threshold, y: s.f1 })) },
    { name: "recall", color: "#34d399", points: sweep.map((s) => ({ x: s.threshold, y: s.recall })) },
    { name: "precision", color: "#f87171", points: sweep.map((s) => ({ x: s.threshold, y: s.precision })) },
  ];

  const thresholds = sweep.map((s) => s.threshold);
  const xDomain = [Math.min(...thresholds), Math.max(...thresholds)];

  return (
    <Card className="p-5">
      <SectionTitle
        eyebrow="Tuning"
        title="Decision Threshold Explorer"
        subtitle="Drag to see how the threshold trades precision against recall"
      />

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_260px]">
        <div>
          <div className="mb-3 flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-sentinel" /> F1</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-ok" /> Recall</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-signal" /> Precision</span>
          </div>
          <LineChart
            series={series}
            xDomain={xDomain}
            yDomain={[0, 1]}
            xLabel="Decision threshold"
            yLabel="Score"
            height={240}
            marker={threshold}
            markerLabel={`t=${threshold.toFixed(2)}`}
            formatX={(v) => v.toFixed(2)}
            formatY={(v) => v.toFixed(2)}
            gridX={6}
            gridY={5}
          />

          <input
            type="range"
            min={xDomain[0]}
            max={xDomain[1]}
            step={0.01}
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
            className="mt-3 w-full accent-cyan-400"
            aria-label="Decision threshold"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatTile label="Threshold" value={threshold.toFixed(2)} tone="cyan" />
          <StatTile label="F1" value={metricsAt ? metricsAt.f1.toFixed(3) : "—"} tone="ok" />
          <StatTile label="Precision" value={metricsAt ? metricsAt.precision.toFixed(3) : "—"} tone="signal" />
          <StatTile label="Recall" value={metricsAt ? metricsAt.recall.toFixed(3) : "—"} tone="default" accent="text-ok" />
        </div>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-haze">
        Lowering the threshold catches more fraud (higher recall) but flags more
        legitimate transactions (lower precision). Raising it does the opposite.
        The model default is tuned to maximise F1.
      </p>
    </Card>
  );
}
