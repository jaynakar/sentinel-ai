import { Link } from "react-router-dom";
import { Link2, BrainCircuit, Gauge } from "lucide-react";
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
            description="Train the hybrid Autoencoder + XGBoost pipeline to generate real evaluation metrics, discrimination curves and SHAP-based explainability."
            action={
              <Link to="/training" className="btn btn-primary">
                <BrainCircuit size={16} /> Train a model
              </Link>
            }
          />
        </Card>
      </Layout>
    );
  }

  const m = metrics.metrics || {};
  const cm = m.confusion_matrix;
  const importance = metrics.feature_importance || [];
  const reconRank = importance.findIndex(
    (f) => f.feature === "Reconstruction_error"
  );

  return (
    <Layout title="Model Performance" subtitle="Real evaluation metrics from the held-out test set">
      {/* Metric tiles */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatTile label="Precision" value={fmt(m.precision)} tone="signal" sub="Fraud precision" />
        <StatTile label="Recall" value={fmt(m.recall)} tone="ok" sub="Fraud captured" />
        <StatTile label="F1" value={fmt(m.f1)} tone="cyan" sub="Balanced score" />
        <StatTile label="ROC-AUC" value={fmt(m.roc_auc)} tone="default" accent="text-aurora" sub="Discrimination" />
        <StatTile label="PR-AUC" value={fmt(m.pr_auc)} tone="default" accent="text-aurora" sub="Imbalanced AUC" />
        <StatTile label="Accuracy" value={fmt(m.accuracy)} tone="amber" sub="Not primary metric" />
      </section>

      <p className="mt-4 text-[11px] leading-relaxed text-haze">
        Fraud datasets are extremely imbalanced, so accuracy is misleading.
        <span className="text-mist"> </span>
        <span className="font-semibold text-signal">Precision</span> measures how
        many flagged transactions are truly fraud;{" "}
        <span className="font-semibold text-ok">Recall</span> measures how much
        fraud is caught. Lowering the threshold raises recall but lowers
        precision — the threshold explorer below lets you explore this trade-off.
      </p>

      {/* Confusion matrix + curves */}
      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <ConfusionMatrix cm={cm} />
        <RocPrCurves
          curves={metrics.curves}
          rocAuc={m.roc_auc}
          prAuc={m.pr_auc}
        />
      </section>

      {/* Feature importance + threshold */}
      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <FeatureImportance importance={importance} />
        <ThresholdExplorer
          sweep={metrics.threshold_sweep}
          chosenThreshold={metrics.chosen_threshold}
        />
      </section>

      {/* Reconstruction error contribution */}
      <section className="mt-6">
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
              <p className="text-sm font-semibold text-sentinel">
                How it works
              </p>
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
              <p className="text-sm font-semibold text-sentinel">
                Pipeline integrity
              </p>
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

function fmt(v) {
  return v != null ? Number(v).toFixed(4) : "—";
}
