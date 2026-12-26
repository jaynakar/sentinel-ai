import { useEffect, useState } from "react";
import {
  Download,
  ShieldCheck,
  AlertTriangle,
  Activity,
} from "lucide-react";
import Layout from "../components/common/Layout";
import {
  Card,
  SectionTitle,
  Badge,
  EmptyState,
  Spinner,
  StatTile,
} from "../components/common/primitives";
import { useApp } from "../lib/useApp";
import api from "../lib/api";

export default function Reports() {
  const { metrics, status } = useApp();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasReport, setHasReport] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([api.history(), fetch(api.reportsUrl()).then((r) => r.ok).catch(() => false)])
      .then(([h, reportOk]) => {
        if (!active) return;
        setHistory(h || []);
        setHasReport(reportOk);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [metrics]);

  const m = metrics?.metrics || {};

  return (
    <Layout title="Reports" subtitle="Investigation reports and detection summaries">
      {/* Download */}
      <Card className="p-6">
        <SectionTitle
          eyebrow="Output"
          title="Investigation Report"
          subtitle="A downloadable PDF summarising flagged transactions and model performance"
        />
        <div className="mt-5 flex flex-wrap items-center gap-4">
          {loading ? (
            <Spinner className="text-sentinel" />
          ) : hasReport ? (
            <a href={api.reportsUrl()} className="btn btn-primary" download>
              <Download size={16} /> Download latest report
            </a>
          ) : (
            <Badge tone="amber">
              <AlertTriangle size={12} /> No report yet — run a batch prediction
            </Badge>
          )}
          {status?.trained && (
            <Badge tone="ok">
              <ShieldCheck size={12} /> Model active
            </Badge>
          )}
        </div>
        {!hasReport && !loading && (
          <p className="mt-3 text-sm text-mist">
            Reports are generated automatically when you run a batch prediction
            from the Investigation page.
          </p>
        )}
      </Card>

      {/* Detection summary */}
      {status?.trained && metrics && (
        <section className="mt-6">
          <Card className="p-5">
            <SectionTitle eyebrow="Summary" title="Detection Summary" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatTile label="Precision" value={fmt(m.precision)} tone="signal" />
              <StatTile label="Recall" value={fmt(m.recall)} tone="ok" />
              <StatTile label="F1" value={fmt(m.f1)} tone="cyan" />
              <StatTile label="ROC-AUC" value={fmt(m.roc_auc)} tone="default" accent="text-aurora" />
            </div>
            {m.confusion_matrix && (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatTile label="True positives" value={m.confusion_matrix.tp} tone="ok" />
                <StatTile label="False positives" value={m.confusion_matrix.fp} tone="signal" />
                <StatTile label="False negatives" value={m.confusion_matrix.fn} tone="amber" />
                <StatTile label="True negatives" value={m.confusion_matrix.tn} tone="default" />
              </div>
            )}
          </Card>
        </section>
      )}

      {/* History */}
      <section className="mt-6">
        <Card className="p-5">
          <SectionTitle eyebrow="Activity" title="Processing History" />
          {loading ? (
            <div className="mt-6 flex justify-center"><Spinner /></div>
          ) : history.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={<Activity size={36} />}
                title="No activity recorded"
                description="Uploads and training runs will appear here."
              />
            </div>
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
    </Layout>
  );
}

function fmt(v) {
  return v != null ? Number(v).toFixed(4) : "—";
}
