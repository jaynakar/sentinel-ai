import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Layers,
  FlaskConical,
} from "lucide-react";
import Layout from "../components/common/Layout";
import {
  Card,
  SectionTitle,
  StatTile,
  EmptyState,
  Badge,
  Spinner,
} from "../components/common/primitives";
import Donut from "../components/charts/Donut";
import Gauge from "../components/charts/Gauge";
import { useApp } from "../lib/useApp";
import api from "../lib/api";

export default function Dashboard() {
  const { dataset, metrics, status } = useApp();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .history()
      .then((h) => active && setHistory(h || []))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [dataset, metrics]);

  const validation = dataset?.validation || {};
  const rows = validation.rows || 0;
  const fraud = validation.fraud_count || 0;
  const legit = validation.legitimate_count || rows - fraud;
  const fraudRate = validation.fraud_rate;
  const trained = status?.trained;
  const m = metrics?.metrics || {};

  return (
    <Layout title="Fraud Intelligence" subtitle="Live overview of datasets and model performance">
      {/* Summary tiles */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Transactions"
          value={rows ? rows.toLocaleString() : "—"}
          sub={dataset ? dataset.name : "No dataset loaded"}
          tone="cyan"
        />
        <StatTile
          label="Fraud detected"
          value={fraud.toLocaleString()}
          sub={fraudRate != null ? `${(fraudRate * 100).toFixed(2)}% of dataset` : "—"}
          tone="signal"
        />
        <StatTile
          label="Legitimate"
          value={legit.toLocaleString()}
          sub="Genuine transactions"
          tone="ok"
        />
        <StatTile
          label="Model status"
          value={trained ? "Active" : "Untrained"}
          sub={
            trained
              ? status?.active_model === "original_research"
                ? "Original research model"
                : "Experimental model"
              : "Train a model"
          }
          tone={trained ? "ok" : "amber"}
        />
      </section>

      {!dataset && (
        <Card className="mt-6">
          <EmptyState
            icon={<Layers size={40} />}
            title="No dataset processed yet"
            description="Upload a credit card dataset to validate it, train the hybrid Autoencoder + XGBoost pipeline, and populate this dashboard with real results."
            action={
              <Link to="/dataset" className="btn btn-primary">
                Go to Dataset workspace
              </Link>
            }
          />
        </Card>
      )}

      {dataset && (
        <>
          {/* Distribution + model performance */}
          <section className="mt-6 grid gap-4 lg:grid-cols-3">
            <Card className="p-5">
              <SectionTitle eyebrow="Distribution" title="Transaction Mix" />
              <div className="mt-4 flex flex-col items-center gap-4">
                <Donut
                  segments={[
                    { value: legit, color: "#34d399" },
                    { value: fraud, color: "#f87171" },
                  ]}
                  centerLabel={rows.toLocaleString()}
                  centerSub="total"
                />
                <div className="flex flex-col gap-1.5 text-xs">
                  <span className="flex items-center gap-2 text-mist">
                    <span className="h-2 w-2 rounded-full bg-ok" /> Legitimate {legit.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-2 text-mist">
                    <span className="h-2 w-2 rounded-full bg-signal" /> Fraud {fraud.toLocaleString()}
                  </span>
                </div>
              </div>
            </Card>

            <Card className="p-5 lg:col-span-2">
              <SectionTitle
                eyebrow="Model quality"
                title="Detection Performance"
                subtitle="Precision and recall are the primary metrics for imbalanced fraud data"
                right={
                  trained ? (
                    status?.active_model === "original_research" ? (
                      <Badge tone="cyan">
                        <FlaskConical size={12} /> Original research
                      </Badge>
                    ) : (
                      <Badge tone="ok">
                        <CheckCircle2 size={12} /> Live model
                      </Badge>
                    )
                  ) : (
                    <Badge tone="amber">Not trained</Badge>
                  )
                }
              />
              {!trained ? (
                <div className="mt-6 flex items-center justify-center gap-2 text-sm text-mist">
                  <AlertTriangle size={16} className="text-amber" />
                  Train a model to see real performance metrics.
                  <Link to="/training" className="ml-2 text-sentinel underline-offset-2 hover:underline">
                    Train now
                  </Link>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <Gauge value={m.precision ?? 0} label="Precision" color="#f87171" />
                  <Gauge value={m.recall ?? 0} label="Recall" color="#34d399" />
                  <Gauge value={m.f1 ?? 0} label="F1" color="#22d3ee" />
                  <Gauge value={m.roc_auc ?? 0} label="ROC-AUC" color="#818cf8" />
                </div>
              )}
              {trained && status?.active_model === "original_research" && (
                <p className="mt-4 text-[11px] leading-relaxed text-haze">
                  These are the <span className="font-semibold text-amber">verified historical evaluation</span> of the original academic research experiment — recorded in the research notebook, not a freshly generated live result. See the Performance page for full provenance and the experimental-model comparison.
                </p>
              )}
            </Card>
          </section>

          {/* Activity */}
          <section className="mt-6">
            <Card className="p-5">
              <SectionTitle eyebrow="Activity" title="Processing History" />
              {loading ? (
                <div className="mt-6 flex justify-center"><Spinner /></div>
              ) : history.length === 0 ? (
                <p className="mt-6 text-sm text-mist">No activity yet.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Detail</th>
                        <th>When</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((h, i) => (
                        <tr key={i}>
                          <td>
                            <Badge tone={h.type === "train" ? "cyan" : "default"}>
                              {h.type === "train" ? "Training" : "Upload"}
                            </Badge>
                          </td>
                          <td>{h.name || h.job_id || "—"}</td>
                          <td>{new Date(h.at * 1000).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </section>
        </>
      )}
    </Layout>
  );
}
