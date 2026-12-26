import { Link } from "react-router-dom";
import { Link2, BrainCircuit, Gauge, FlaskConical, Cpu, Info } from "lucide-react";
import Layout from "../components/common/Layout";
import {
  Card,
  SectionTitle,
  StatTile,
  EmptyState,
  Badge,
} from "../components/common/primitives";
import ConfusionMatrix from "../components/charts/ConfusionMatrix";
import RocPrCurves from "../components/charts/RocPrCurves";
import FeatureImportance from "../components/charts/FeatureImportance";
import ThresholdExplorer from "../components/charts/ThresholdExplorer";
import { useApp } from "../lib/useApp";

export default function Performance() {
  const { metrics, status } = useApp();

  if (!status?.trained || !metrics) {
    return (
      <Layout title="Model Performance" subtitle="Evaluation, curves and explainability">
        <Card className="p-5">
          <EmptyState
            icon={<Gauge size={40} />}
            title="No trained model yet"
            description="The original research model is the default. Train an experimental model to generate live evaluation curves and comparisons."
            action={
              <Link to="/training" className="btn btn-primary">
                <BrainCircuit size={16} /> Train an experimental model
              </Link>
            }
          />
        </Card>
      </Layout>
    );
  }

  // Original research model — documented verified historical evaluation.
  const research = metrics.research_evaluation;
  const rm = research?.metrics || metrics.metrics || {};
  const rcm = rm.confusion_matrix;
  const provenance = research?.provenance;

  // Experimental (newly-trained) model — live metrics + curves.
  const exp = metrics.experimental;
  const expMetrics = exp?.metrics || {};
  const expCurves = exp?.curves || {};
  const importance = metrics.feature_importance || exp?.feature_importance || [];
  const reconRank = importance.findIndex(
    (f) => f.feature === "Reconstruction_error"
  );

  return (
    <Layout title="Model Performance" subtitle="Original research evaluation and experimental comparison">
      {/* Model distinction banner */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Badge tone="cyan">
          <FlaskConical size={12} /> Original Research Model
        </Badge>
        <span className="text-[11px] text-haze">
          {metrics.evaluation_status === "documented_historical"
            ? "Verified historical evaluation (documented)"
            : metrics.evaluation_status === "reproduced"
            ? "Independently reproduced"
            : "Active model"}
        </span>
        {exp ? (
          <Badge tone="default">
            <Cpu size={12} /> Experimental model trained
          </Badge>
        ) : null}
      </div>

      {/* ===== Original Research Model — documented evaluation ===== */}
      <section>
        <SectionTitle
          eyebrow="Original Research"
          title="Verified Evaluation — Original Research Model"
          right={
            <Badge tone={metrics.evaluation_status === "documented_historical" ? "amber" : "ok"}>
              {metrics.evaluation_status === "documented_historical"
                ? "Documented historical"
                : metrics.evaluation_status === "reproduced"
                ? "Reproduced"
                : "Active"}
            </Badge>
          }
        />
        <p className="mt-2 text-[11px] leading-relaxed text-haze">
          These are the verified results of the original academic research
          experiment (Hybrid Autoencoder + XGBoost on the Kaggle credit-card
          fraud dataset), recorded in the research notebook. They are{" "}
          <span className="font-semibold text-amber">
            documented historical evaluation
          </span>{" "}
          — shown here for provenance, not as a freshly generated live result.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <StatTile label="Precision" value={fmt(rm.precision)} tone="signal" sub="Fraud precision" />
          <StatTile label="Recall" value={fmt(rm.recall)} tone="ok" sub="Fraud captured" />
          <StatTile label="F1" value={fmt(rm.f1)} tone="cyan" sub="Balanced score" />
          <StatTile label="ROC-AUC" value={fmt(rm.roc_auc)} tone="default" accent="text-aurora" sub="Discrimination" />
          <StatTile label="PR-AUC" value={fmt(rm.pr_auc)} tone="default" accent="text-aurora" sub="Imbalanced AUC" />
          <StatTile label="Threshold" value={fmt(rm.threshold)} tone="amber" sub="Decision threshold" />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <ConfusionMatrix cm={rcm} title="Original Research — Confusion Matrix" />
          <Card className="p-5">
            <SectionTitle eyebrow="Provenance" title="Evaluation Context" />
            {provenance ? (
              <dl className="mt-3 space-y-2 text-sm">
                <Row k="Source" v={provenance.source} />
                <Row k="Model" v={provenance.model} />
                <Row k="Dataset" v={provenance.dataset} />
                <Row k="Split" v={provenance.split} />
                <Row k="Threshold selection" v={provenance.threshold_selection} />
                <Row k="Test set" v={`${provenance.test_rows} rows · ${provenance.test_fraud} frauds`} />
                <Row
                  k="Reproduced"
                  v={provenance.reproduced ? "Yes" : "No — see note"}
                />
              </dl>
            ) : null}
            {provenance && !provenance.reproduced ? (
              <p className="mt-3 rounded-lg border border-amber/30 bg-amber/5 p-3 text-[11px] leading-relaxed text-amber/90">
                <Info size={12} className="mr-1 inline" />
                {provenance.reproduction_note}
              </p>
            ) : null}
          </Card>
        </div>
      </section>

      {/* ===== Experimental model — live evaluation ===== */}
      {exp ? (
        <section className="mt-8">
          <SectionTitle
            eyebrow="Experimental"
            title="Experimental Model — Live Evaluation"
            right={<Badge tone="default">Newly trained</Badge>}
          />
          <p className="mt-2 text-[11px] leading-relaxed text-haze">
            Live metrics computed from an experimental model trained on uploaded
            data. Compare against the original research model below. The
            original research model remains the default unless this model shows a
            genuine, reproducible improvement.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatTile label="Precision" value={fmt(expMetrics.precision)} tone="signal" />
            <StatTile label="Recall" value={fmt(expMetrics.recall)} tone="ok" />
            <StatTile label="F1" value={fmt(expMetrics.f1)} tone="cyan" />
            <StatTile label="ROC-AUC" value={fmt(expMetrics.roc_auc)} tone="default" accent="text-aurora" />
            <StatTile label="PR-AUC" value={fmt(expMetrics.pr_auc)} tone="default" accent="text-aurora" />
            <StatTile label="Threshold" value={fmt(metrics.chosen_threshold)} tone="amber" />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <ConfusionMatrix cm={expMetrics.confusion_matrix} title="Experimental — Confusion Matrix" />
            <RocPrCurves curves={expCurves} rocAuc={expMetrics.roc_auc} prAuc={expMetrics.pr_auc} />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <FeatureImportance importance={importance} />
            <ThresholdExplorer
              sweep={metrics.threshold_sweep}
              chosenThreshold={metrics.chosen_threshold}
            />
          </div>

          {/* Comparison */}
          {metrics.comparison ? (
            <Card className="mt-6 p-5">
              <SectionTitle eyebrow="Comparison" title="Original Research vs Experimental" />
              <ComparisonTable comparison={metrics.comparison} />
            </Card>
          ) : null}
        </section>
      ) : (
        <section className="mt-8">
          <Card className="p-5">
            <SectionTitle eyebrow="Experimental" title="Experimental Model" />
            <p className="mt-2 text-[11px] leading-relaxed text-haze">
              No experimental model has been trained yet. The original research
              model is the default. Curves, threshold sweep and feature
              importance become available here after training an experimental
              model, or after independently reproducing the research evaluation
              with the original Kaggle dataset.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link to="/training" className="btn btn-secondary">
                <BrainCircuit size={14} /> Train experimental model
              </Link>
            </div>
          </Card>
        </section>
      )}

      {/* ===== Reconstruction error contribution ===== */}
      <section className="mt-8">
        <Card className="p-5">
          <SectionTitle
            eyebrow="Explainability"
            title="Reconstruction Error Contribution"
            right={
              reconRank >= 0 ? (
                <Badge tone="cyan">
                  <Link2 size={12} /> Rank #{reconRank + 1}
                </Badge>
              ) : null
            }
          />
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-ink-700/50 bg-ink-850/40 p-4">
              <p className="text-sm font-semibold text-sentinel">How it works</p>
              <p className="mt-2 text-sm leading-relaxed text-mist">
                The Autoencoder is trained exclusively on legitimate
                transactions. For each transaction it reconstructs the input and
                measures the mean squared error. Transactions that deviate from
                learned normality produce a high{" "}
                <span className="font-semibold text-sentinel">
                  Reconstruction_error
                </span>{" "}
                value, which XGBoost uses as its final input feature to detect
                anomalous fraud patterns.
              </p>
            </div>
            <div className="rounded-xl border border-ink-700/50 bg-ink-850/40 p-4">
              <p className="text-sm font-semibold text-sentinel">Pipeline integrity</p>
              <ul className="mt-2 space-y-1.5 text-sm text-mist">
                <li className="flex items-start gap-2">
                  <span className="text-sentinel">•</span>
                  Reconstruction error is generated by the trained Autoencoder —
                  not hardcoded or mocked.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-sentinel">•</span>
                  XGBoost receives the augmented matrix (30 base features +
                  Reconstruction_error).
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-sentinel">•</span>
                  Same preprocessing and feature ordering across train,
                  evaluation and prediction.
                </li>
              </ul>
            </div>
          </div>
        </Card>
      </section>
    </Layout>
  );
}

function Row({ k, v }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
      <dt className="w-40 shrink-0 text-haze">{k}</dt>
      <dd className="text-mist">{v}</dd>
    </div>
  );
}

function ComparisonTable({ comparison }) {
  const rows = [
    ["Precision", "precision"],
    ["Recall", "recall"],
    ["F1", "f1"],
    ["ROC-AUC", "roc_auc"],
    ["PR-AUC", "pr_auc"],
  ];
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="data-table w-full">
        <thead>
          <tr>
            <th>Metric</th>
            <th>Original Research</th>
            <th>Experimental</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, key]) => (
            <tr key={key}>
              <td className="font-medium text-fog">{label}</td>
              <td className="text-sentinel">
                {fmt(comparison.original_research?.[key])}
              </td>
              <td className="text-mist">{fmt(comparison.experimental?.[key])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function fmt(v) {
  return v != null ? Number(v).toFixed(4) : "—";
}
