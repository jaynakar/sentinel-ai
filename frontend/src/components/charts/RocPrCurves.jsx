import { useState } from "react";
import LineChart from "./LineChart";
import { Card, SectionTitle, SegmentedControl } from "../common/primitives";

export default function RocPrCurves({ curves, rocAuc, prAuc }) {
  const [view, setView] = useState("roc");

  if (!curves || (!curves.roc && !curves.pr)) {
    return (
      <Card className="p-5">
        <SectionTitle eyebrow="Evaluation" title="Discrimination Curves" />
        <p className="mt-4 text-sm text-mist">
          No curve data available. Train a model to generate ROC and
          precision-recall curves.
        </p>
      </Card>
    );
  }

  const isRoc = view === "roc";
  const points = isRoc
    ? curves.roc.fpr.map((x, i) => ({ x, y: curves.roc.tpr[i] }))
    : curves.pr.recall.map((x, i) => ({ x, y: curves.pr.precision[i] }));

  const series = [
    { name: "model", color: "#22d3ee", points, area: true, fillOpacity: 0.12 },
  ];
  if (isRoc) {
    series.push({
      name: "random",
      color: "rgba(148,163,184,0.5)",
      points: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
      area: false,
    });
  }

  const auc = isRoc ? rocAuc : prAuc;

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <SectionTitle
          eyebrow="Evaluation"
          title={isRoc ? "Receiver Operating Characteristic" : "Precision–Recall"}
        />
        <SegmentedControl
          value={view}
          onChange={setView}
          options={[
            { value: "roc", label: "ROC" },
            { value: "pr", label: "PR" },
          ]}
        />
      </div>

      <div className="mt-5 flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-sentinel" />
          <span className="text-xs text-mist">Model</span>
        </div>
        {isRoc && (
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full border border-mist/50" />
            <span className="text-xs text-mist">Random</span>
          </div>
        )}
        <div className="ml-auto chip chip-cyan">
          {isRoc ? "ROC-AUC" : "PR-AUC"}:{" "}
          <span className="font-semibold text-sentinel">
            {auc != null ? auc.toFixed(4) : "—"}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <LineChart
          series={series}
          xDomain={[0, 1]}
          yDomain={[0, 1]}
          xLabel={isRoc ? "False Positive Rate" : "Recall"}
          yLabel={isRoc ? "True Positive Rate" : "Precision"}
          height={260}
          formatX={(v) => v.toFixed(1)}
          formatY={(v) => v.toFixed(1)}
          gridX={5}
          gridY={5}
        />
      </div>
    </Card>
  );
}
