import { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  BrainCircuit,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  Upload,
  Gauge,
} from "lucide-react";
import Layout from "../components/common/Layout";
import {
  Card,
  SectionTitle,
  Badge,
  Spinner,
  ProgressBar,
} from "../components/common/primitives";
import { useApp } from "../lib/useApp";
import api from "../lib/api";

const PHASES = [
  { key: "validate", label: "Validate", icon: "🔍" },
  { key: "preprocess", label: "Preprocess", icon: "⚙" },
  { key: "autoencoder", label: "Autoencoder", icon: "🧠" },
  { key: "reconstruction", label: "Reconstruction Error", icon: "📈" },
  { key: "xgboost", label: "XGBoost", icon: "🛡" },
  { key: "evaluate", label: "Evaluate", icon: "✓" },
];

const PHASE_ORDER = PHASES.map((p) => p.key);

export default function Training() {
  const { dataset, status, refreshMetrics, refreshStatus } = useApp();
  const [job, setJob] = useState(null);
  const [phase, setPhase] = useState(null);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [training, setTraining] = useState(false);
  const [uploading, setUploading] = useState(false);
  const pollRef = useRef(null);

  const stopPoll = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => () => stopPoll(), [stopPoll]);

  const poll = useCallback(
    (jobId) => {
      stopPoll();
      pollRef.current = setInterval(async () => {
        try {
          const j = await api.getJob(jobId);
          setJob(j);
          setPhase(j.phase);
          setProgress(j.progress);
          setMessage(j.message);
          if (j.status === "complete") {
            stopPoll();
            setTraining(false);
            const r = await api.getJobResult(jobId);
            setResult(r.result);
            await refreshMetrics();
            await refreshStatus();
          } else if (j.status === "error") {
            stopPoll();
            setTraining(false);
            setError(j.error || "Training failed.");
          }
        } catch (e) {
          stopPoll();
          setTraining(false);
          setError(e.message || "Failed to poll training job.");
        }
      }, 700);
    },
    [stopPoll, refreshMetrics, refreshStatus]
  );

  const startTraining = async () => {
    setTraining(true);
    setError(null);
    setResult(null);
    setPhase(null);
    setProgress(0);
    setMessage("Starting…");
    try {
      const res = await api.train();
      poll(res.job_id);
    } catch (e) {
      setTraining(false);
      setError(e.message || "Could not start training.");
    }
  };

  const uploadAndTrain = async (file) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const report = await api.uploadDataset(file);
      if (!report.valid) {
        setError("Dataset validation failed: " + (report.errors?.[0] || "invalid"));
        setUploading(false);
        return;
      }
      await startTraining();
    } catch (e) {
      setError(e.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const currentPhaseIndex = phase
    ? PHASE_ORDER.indexOf(phase)
    : -1;

  return (
    <Layout title="Model Training" subtitle="Run the full hybrid pipeline with live progress">
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-lg border border-ink-700/50 bg-ink-850/40 px-3 py-2">
        <Badge tone="default">
          <BrainCircuit size={12} /> Experimental training
        </Badge>
        <span className="text-[11px] leading-relaxed text-haze">
          Training here produces a separate experimental model stored under
          <span className="text-mist"> models/experimental/</span>. The original
          research model remains the default — train here to compare, not to
          replace, the published research weights.
        </span>
      </div>
      {/* Status + action */}
      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <SectionTitle
            eyebrow="Pipeline"
            title="Train Hybrid Model"
            subtitle="Autoencoder on legitimate transactions → Reconstruction_error → XGBoost"
          />
          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-ink-700/50 bg-ink-850/40 px-4 py-3">
              <div className="flex items-center gap-3">
                <BrainCircuit size={18} className="text-sentinel" />
                <div>
                  <p className="text-sm font-medium text-fog">
                    {dataset ? `${dataset.rows.toLocaleString()} rows loaded` : "No dataset loaded"}
                  </p>
                  <p className="text-xs text-mist">
                    {dataset?.validation?.has_target
                      ? "Labelled dataset ready for training"
                      : "Needs a Class column to train"}
                  </p>
                </div>
              </div>
              {status?.trained && (
                <Badge tone="ok">
                  {status?.active_model === "original_research"
                    ? "Original research active"
                    : "Experimental model active"}
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={startTraining}
                disabled={!dataset || training || uploading || !dataset?.validation?.has_target}
                className="btn btn-primary"
              >
                {training ? <Loader2 size={16} className="animate-spin" /> : <BrainCircuit size={16} />}
                {training ? "Training…" : "Start training"}
              </button>
              <label className="btn btn-ghost cursor-pointer">
                <Upload size={16} /> Upload &amp; train
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={(e) => uploadAndTrain(e.target.files?.[0])}
                />
              </label>
              {!dataset && (
                <Link to="/dataset" className="btn btn-ghost">
                  Go to Dataset
                </Link>
              )}
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <SectionTitle eyebrow="Current model" title="Model Status" />
          <div className="mt-4 space-y-3 text-sm">
            <Row label="Status" value={status?.trained ? "Trained" : "Untrained"} tone={status?.trained ? "ok" : "amber"} />
            <Row
              label="Model source"
              value={
                status?.active_model === "original_research"
                  ? "Original research"
                  : status?.experimental_trained
                  ? "Experimental"
                  : "—"
              }
            />
            <Row label="Features" value={status?.feature_count ? `${status.feature_count} hybrid` : "—"} />
            <Row label="Threshold" value={status?.threshold != null ? status.threshold.toFixed(3) : "—"} />
            {status?.trained && (
              <Link to="/performance" className="btn btn-ghost mt-2 w-full">
                <Gauge size={16} /> View performance
              </Link>
            )}
          </div>
        </Card>
      </section>

      {/* Progress / stepper */}
      {(training || job || result || error) && (
        <section className="mt-6">
          <Card className="p-5">
            <SectionTitle eyebrow="Progress" title="Training Pipeline" />

            {error ? (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-signal/30 bg-signal/5 p-4">
                <AlertTriangle size={20} className="mt-0.5 shrink-0 text-signal" />
                <div>
                  <p className="font-semibold text-signal">Training failed</p>
                  <p className="mt-1 text-sm text-signal-soft">{error}</p>
                </div>
              </div>
            ) : (
              <>
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-sm text-mist">{message}</span>
                  <span className="text-sm font-semibold tabular-nums text-sentinel">
                    {Math.round(progress)}%
                  </span>
                </div>
                <ProgressBar value={progress} className="mt-2" />

                {/* Stepper */}
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {PHASES.map((p) => {
                    const idx = PHASE_ORDER.indexOf(p.key);
                    const done = currentPhaseIndex > idx || (result && result.status === "complete");
                    const active = currentPhaseIndex === idx;
                    return (
                      <div
                        key={p.key}
                        className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition ${
                          done
                            ? "border-ok/30 bg-ok/5"
                            : active
                            ? "border-sentinel/40 bg-sentinel/5"
                            : "border-ink-700/50 bg-ink-850/30"
                        }`}
                      >
                        <span className="text-xl">
                          {done ? (
                            <CheckCircle2 size={18} className="text-ok" />
                          ) : active ? (
                            <Spinner size={16} className="text-sentinel" />
                          ) : (
                            <span className="text-haze">{p.icon}</span>
                          )}
                        </span>
                        <span
                          className={`text-[11px] font-medium ${
                            done || active ? "text-fog" : "text-haze"
                          }`}
                        >
                          {p.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {result?.status === "complete" && (
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ok/30 bg-ok/5 p-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 size={22} className="text-ok" />
                      <div>
                        <p className="font-semibold text-ok">Training complete</p>
                        <p className="text-sm text-mist">
                          Metrics computed from the held-out test set.
                        </p>
                      </div>
                    </div>
                    <Link to="/performance" className="btn btn-primary">
                      View results
                    </Link>
                  </div>
                )}
              </>
            )}
          </Card>
        </section>
      )}

      {/* Result metrics preview */}
      {result?.status === "complete" && result.result?.metrics && (
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Precision", value: result.result.metrics.precision, tone: "signal" },
            { label: "Recall", value: result.result.metrics.recall, tone: "ok" },
            { label: "F1", value: result.result.metrics.f1, tone: "cyan" },
            { label: "ROC-AUC", value: result.result.metrics.roc_auc, tone: "default" },
          ].map((s) => (
            <Card key={s.label} className="p-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-haze">
                {s.label}
              </p>
              <p className={`mt-2 text-2xl font-semibold tabular-nums ${
                s.tone === "signal" ? "text-signal" : s.tone === "ok" ? "text-ok" : "text-sentinel"
              }`}>
                {s.value != null ? s.value.toFixed(4) : "—"}
              </p>
            </Card>
          ))}
        </section>
      )}
    </Layout>
  );
}

function Row({ label, value, tone }) {
  const color =
    tone === "ok" ? "text-ok" : tone === "amber" ? "text-amber" : "text-fog";
  return (
    <div className="flex items-center justify-between">
      <span className="text-mist">{label}</span>
      <span className={`font-semibold ${color}`}>{value}</span>
    </div>
  );
}
