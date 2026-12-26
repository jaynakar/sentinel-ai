import { Card, SectionTitle } from "../common/primitives";

export default function ConfusionMatrix({ cm }) {
  if (!cm) {
    return (
      <Card className="p-5">
        <SectionTitle eyebrow="Evaluation" title="Confusion Matrix" />
        <p className="mt-4 text-sm text-mist">No model has been evaluated yet.</p>
      </Card>
    );
  }

  const { tn, fp, fn, tp } = cm;

  const cell = (label, value, tone) => (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border p-5 ${tone}`}
    >
      <span className="text-[11px] font-semibold uppercase tracking-wider text-mist">
        {label}
      </span>
      <span className="mt-2 text-3xl font-semibold tabular-nums text-white">
        {value}
      </span>
    </div>
  );

  return (
    <Card className="p-5">
      <SectionTitle
        eyebrow="Evaluation"
        title="Confusion Matrix"
        subtitle="Held-out test set predictions"
      />
      <div className="mt-5 grid grid-cols-2 gap-3">
        {cell("True Negative", tn, "border-ink-600/50 bg-ink-850/50")}
        {cell("False Positive", fp, "border-signal/30 bg-signal/5")}
        {cell("False Negative", fn, "border-amber/30 bg-amber/5")}
        {cell("True Positive", tp, "border-ok/30 bg-ok/5")}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-[11px] text-haze">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-ok" /> Correct
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-signal" /> False positive
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-amber" /> False negative
        </span>
      </div>
    </Card>
  );
}
