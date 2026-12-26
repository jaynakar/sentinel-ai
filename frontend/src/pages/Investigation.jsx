import { useState } from "react";
import {
  Radar,
  ScanSearch,
  Upload,
  ShieldAlert,
  ShieldCheck,
  Activity,
  Download,
} from "lucide-react";
import Layout from "../components/common/Layout";
import {
  Card,
  SectionTitle,
  Spinner,
  EmptyState,
} from "../components/common/primitives";
import { useApp } from "../lib/useApp";
import api from "../lib/api";

const FEATURES = [
  "Time",
  ...Array.from({ length: 28 }, (_, i) => `V${i + 1}`),
  "Amount",
];

export default function Investigation() {
  const { dataset, status } = useApp();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Batch
  const [batch, setBatch] = useState(null);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchError, setBatchError] = useState(null);
  const [selected, setSelected] = useState(null);

  const loadSample = () => {
    const preview = dataset?.preview?.preview?.[0];
    if (preview) {
      const base = FEATURES.map((f) => preview[FEATURES.indexOf(f)]);
      setInput(base.join(", "));
      setResult(null);
      setError(null);
    }
  };

  const analyze = async () => {
    const values = input
      .split(",")
      .map((v) => parseFloat(v.trim()))
      .filter((v) => !Number.isNaN(v));
    if (values.length !== 30) {
      setError(`Enter exactly 30 numeric feature values (got ${values.length}).`);
      setResult(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.predict(values);
      setResult(res);
    } catch (e) {
      setError(e.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const runBatch = async (file) => {
    if (!file) return;
    setBatchLoading(true);
    setBatchError(null);
    try {
      const res = await api.predictCsv(file);
      setBatch(res);
      setSelected(null);
    } catch (e) {
      setBatchError(e.message);
    } finally {
      setBatchLoading(false);
    }
  };

  return (
    <Layout title="Transaction Investigation" subtitle="Inspect individual predictions and why they were flagged">
      {!status?.trained && (
        <Card className="p-5 mb-6">
          <EmptyState
            icon={<Radar size={36} />}
            title="No trained model available"
            description="Train the model first, then investigate individual transactions with the trained pipeline."
          />
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Single transaction */}
        <Card className="p-5">
          <SectionTitle
            eyebrow="Single"
            title="Investigate a Transaction"
            subtitle="Enter 30 base features: Time, V1–V28, Amount"
            right={
              dataset ? (
                <button onClick={loadSample} className="btn btn-ghost text-xs">
                  Load sample
                </button>
              ) : null
            }
          />
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="-49.2, 1.4, -0.3, ... , 149.9"
            rows={5}
            className="input mt-4 font-mono text-xs"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {FEATURES.map((f, i) => (
              <span key={f} className="chip" title={`position ${i + 1}`}>
                {f}
              </span>
            ))}
          </div>
          <button
            onClick={analyze}
            disabled={loading || !status?.trained}
            className="btn btn-primary mt-4 w-full"
          >
            {loading ? <Spinner className="text-ink-950" /> : <ScanSearch size={16} />}
            Analyze transaction
          </button>
          {error && <p className="mt-3 text-sm text-signal">{error}</p>}

          {result && <TransactionResult result={result} />}
        </Card>

        {/* Batch */}
        <Card className="p-5">
          <SectionTitle
            eyebrow="Batch"
            title="Predict on a Dataset"
            subtitle="Upload an unlabeled CSV to score many transactions"
          />
          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-ink-600/60 p-8 text-center transition hover:border-sentinel/50">
            {batchLoading ? (
              <Spinner className="text-sentinel" />
            ) : (
              <>
                <Upload size={28} className="text-sentinel" />
                <p className="mt-3 text-sm font-semibold text-white">
                  Drop CSV to predict
                </p>
                <p className="mt-1 text-xs text-mist">Works with or without Class</p>
              </>
            )}
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => runBatch(e.target.files?.[0])}
            />
          </label>
          {batchError && <p className="mt-3 text-sm text-signal">{batchError}</p>}

          {batch && (
            <div className="mt-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <MiniStat label="Total" value={batch.summary.total_transactions} />
                <MiniStat label="Fraud" value={batch.summary.fraud_detected} tone="signal" />
                <MiniStat label="Legit" value={batch.summary.legitimate_transactions} tone="ok" />
                <MiniStat label="Fraud rate" value={`${(batch.summary.fraud_rate * 100).toFixed(2)}%`} />
              </div>
              {batch.report_url && (
                <a
                  href={api.reportsUrl()}
                  className="btn btn-ghost mt-3 w-full"
                  download
                >
                  <Download size={16} /> Download investigation report
                </a>
              )}
              <div className="mt-4 max-h-72 overflow-y-auto rounded-xl border border-ink-700/50">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Probability</th>
                      <th>Verdict</th>
                      <th>Risk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {batch.predictions.slice(0, 100).map((p) => (
                      <tr
                        key={p.row_number}
                        onClick={() => setSelected(p)}
                        className={`cursor-pointer ${selected?.row_number === p.row_number ? "bg-sentinel/5" : ""}`}
                      >
                        <td>{p.row_number}</td>
                        <td className="font-mono">{p.fraud_probability.toFixed(4)}</td>
                        <td>
                          {p.prediction_code === 1 ? (
                            <span className="text-signal">Fraud</span>
                          ) : (
                            <span className="text-ok">Legit</span>
                          )}
                        </td>
                        <td>{p.risk_level}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {selected && (
                <div className="mt-4 rounded-xl border border-sentinel/30 bg-sentinel/5 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-sentinel">
                    Transaction #{selected.row_number}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
                    <KV label="Probability" value={selected.fraud_probability.toFixed(4)} />
                    <KV label="Reconstruction error" value={selected.reconstruction_error.toFixed(6)} />
                    <KV label="Verdict" value={selected.label} />
                    <KV label="Risk" value={selected.risk_level} />
                  </div>
                  <button onClick={() => setSelected(null)} className="btn btn-ghost mt-3 text-xs">
                    Close
                  </button>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
}

function TransactionResult({ result }) {
  const fraud = result.prediction_code === 1;
  const contributions = (result.explanation?.contributions || []).slice(0, 8);
  const maxShap = Math.max(...contributions.map((c) => Math.abs(c.shap)), 0.0001);

  return (
    <div className="mt-5 animate-fade-up space-y-4">
      {/* Verdict */}
      <div
        className={`flex items-center justify-between rounded-xl border p-4 ${
          fraud
            ? "border-signal/30 bg-signal/5"
            : "border-ok/30 bg-ok/5"
        }`}
      >
        <div className="flex items-center gap-3">
          {fraud ? (
            <ShieldAlert size={24} className="text-signal" />
          ) : (
            <ShieldCheck size={24} className="text-ok" />
          )}
          <div>
            <p className={`text-lg font-semibold ${fraud ? "text-signal" : "text-ok"}`}>
              {result.label}
            </p>
            <p className="text-xs text-mist">
              Threshold {result.threshold.toFixed(2)} · {result.risk_level} risk
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold tabular-nums text-white">
            {(result.fraud_probability * 100).toFixed(2)}%
          </p>
          <p className="text-[10px] uppercase tracking-wider text-haze">
            fraud probability
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <KV label="Confidence" value={`${(result.confidence * 100).toFixed(1)}%`} />
        <KV label="Reconstruction error" value={result.reconstruction_error.toFixed(6)} />
        <KV label="Model" value="Sentinel Hybrid" />
      </div>

      {/* Explanation */}
      {contributions.length > 0 && (
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-haze">
            <Activity size={14} /> Contributing features
          </p>
          <div className="mt-3 space-y-2">
            {contributions.map((c) => {
              const isRecon = c.feature === "Reconstruction_error";
              const pct = (Math.abs(c.shap) / maxShap) * 100;
              return (
                <div key={c.feature} className="flex items-center gap-3">
                  <span
                    className={`w-36 shrink-0 truncate text-xs ${isRecon ? "text-sentinel" : "text-mist"}`}
                    title={c.feature}
                  >
                    {c.feature}
                  </span>
                  <div className="relative h-5 flex-1 overflow-hidden rounded bg-ink-800/60">
                    <div
                      className={`absolute top-0 h-full ${
                        c.shap >= 0
                          ? "left-0 bg-sentinel/60"
                          : "right-0 bg-signal/50"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-16 shrink-0 text-right font-mono text-[10px] text-mist">
                    {c.shap >= 0 ? "+" : ""}
                    {c.shap.toFixed(4)}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-haze">
            SHAP values show how each feature pushed the prediction toward or
            away from fraud.
          </p>
        </div>
      )}
    </div>
  );
}

function KV({ label, value }) {
  return (
    <div className="rounded-lg border border-ink-700/50 bg-ink-850/40 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-haze">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums text-fog">{value}</p>
    </div>
  );
}

function MiniStat({ label, value, tone }) {
  const color =
    tone === "signal" ? "text-signal" : tone === "ok" ? "text-ok" : "text-fog";
  return (
    <div className="rounded-lg border border-ink-700/50 bg-ink-850/40 px-3 py-2.5">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-haze">
        {label}
      </p>
      <p className={`mt-1 text-sm font-semibold tabular-nums ${color}`}>{value}</p>
    </div>
  );
}
