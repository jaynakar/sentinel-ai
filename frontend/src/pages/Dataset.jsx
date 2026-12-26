import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Download,
  BrainCircuit,
  Database,
  Layers,
} from "lucide-react";
import Layout from "../components/common/Layout";
import {
  Card,
  SectionTitle,
  Badge,
  Spinner,
  EmptyState,
} from "../components/common/primitives";
import { useApp } from "../lib/useApp";
import api from "../lib/api";

export default function Dataset() {
  const { dataset, refreshDataset, refreshMetrics } = useApp();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [processed, setProcessed] = useState(null);
  const [processedError, setProcessedError] = useState(false);

  useEffect(() => {
    if (!dataset) return;
    let active = true;
    (async () => {
      try {
        const p = await api.getProcessedDataset();
        if (active) {
          setProcessed(p);
          setProcessedError(false);
        }
      } catch {
        if (active) setProcessedError(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [dataset]);

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const report = await api.uploadDataset(file);
      await refreshDataset();
      await refreshMetrics();
      if (!report.valid) {
        setError("Validation failed — see the issues below.");
      }
    } catch (e) {
      setError(e.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  const validation = dataset?.validation || {};
  const preview = dataset?.preview;

  return (
    <Layout title="Dataset Workspace" subtitle="Upload, validate and inspect transaction data">
      {/* Upload zone */}
      <Card className="p-6">
        <SectionTitle
          eyebrow="Ingest"
          title="Upload Dataset"
          subtitle="Drop the original creditcard.csv — Time, V1–V28, Amount, Class"
        />
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`mt-5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition ${
            dragging
              ? "border-sentinel bg-sentinel/5"
              : "border-ink-600/60 hover:border-sentinel/50"
          }`}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <Spinner size={28} className="text-sentinel" />
              <p className="text-sm text-mist">Validating dataset…</p>
            </div>
          ) : (
            <>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sentinel/30 bg-sentinel/10 text-sentinel">
                <Upload size={24} />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">
                Drag &amp; drop CSV here
              </h3>
              <p className="mt-1 text-sm text-mist">
                or click to browse · CSV only
              </p>
              <input
                ref={fileRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <button
                onClick={() => fileRef.current?.click()}
                className="btn btn-primary mt-6"
              >
                <FileText size={16} /> Select CSV
              </button>
            </>
          )}
        </div>
        {error && (
          <p className="mt-3 text-sm text-signal">{error}</p>
        )}
      </Card>

      {/* Validation report */}
      {dataset && (
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <SectionTitle
              eyebrow="Validation"
              title="Data Quality Report"
              right={
                validation.valid ? (
                  <Badge tone="ok"><CheckCircle2 size={12} /> Valid</Badge>
                ) : (
                  <Badge tone="signal"><XCircle size={12} /> Invalid</Badge>
                )
              }
            />
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MiniStat label="Rows" value={validation.rows?.toLocaleString()} />
              <MiniStat label="Columns" value={validation.columns} />
              <MiniStat
                label="Fraud rate"
                value={
                  validation.fraud_rate != null
                    ? `${(validation.fraud_rate * 100).toFixed(2)}%`
                    : "—"
                }
              />
              <MiniStat
                label="Target"
                value={validation.has_target ? "Class present" : "Unlabeled"}
              />
            </div>

            {validation.errors?.length > 0 && (
              <div className="mt-5 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-signal">
                  Errors
                </p>
                {validation.errors.map((e, i) => (
                  <div key={i} className="flex items-start gap-2 rounded-lg border border-signal/20 bg-signal/5 px-3 py-2 text-sm text-signal-soft">
                    <XCircle size={15} className="mt-0.5 shrink-0" /> {e}
                  </div>
                ))}
              </div>
            )}

            {validation.warnings?.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber">
                  Warnings
                </p>
                {validation.warnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-2 rounded-lg border border-amber/20 bg-amber/5 px-3 py-2 text-sm text-amber">
                    <AlertTriangle size={15} className="mt-0.5 shrink-0" /> {w}
                  </div>
                ))}
              </div>
            )}

            {validation.valid && validation.errors?.length === 0 && (
              <div className="mt-5 flex items-center gap-2 text-sm text-ok">
                <CheckCircle2 size={16} /> Dataset passed all validation checks.
              </div>
            )}
          </Card>

          <Card className="p-5">
            <SectionTitle eyebrow="Structure" title="Feature Schema" />
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-haze">
                  Original features
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(validation.feature_columns || []).map((c) => (
                    <span key={c} className="chip">{c}</span>
                  ))}
                </div>
              </div>
              <div className="h-px bg-ink-700/50" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-haze">
                  Augmented features
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(validation.feature_columns || []).map((c) => (
                    <span key={c} className="chip">{c}</span>
                  ))}
                  <span className="chip chip-cyan">Reconstruction_error</span>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-haze">
                  After training, the Autoencoder-generated{" "}
                  <span className="font-semibold text-sentinel">Reconstruction_error</span>{" "}
                  is appended as the final feature column before XGBoost.
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate("/training")}
              className="btn btn-primary mt-5 w-full"
            >
              <BrainCircuit size={16} /> Train model
            </button>
          </Card>
        </section>
      )}

      {/* Preview */}
      {dataset && preview && (
        <section className="mt-6">
          <Card className="p-5">
            <SectionTitle
              eyebrow="Preview"
              title="Dataset Preview"
              subtitle={`First ${preview.preview?.length || 0} rows`}
            />
            <div className="mt-4 overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    {preview.columns?.map((c) => (
                      <th key={c}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.preview?.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => (
                        <td key={j} className="font-mono text-[11px]">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>
      )}

      {/* Processed dataset */}
      {dataset && (
        <section className="mt-6">
          <Card className="p-5">
            <SectionTitle
              eyebrow="Augmented"
              title="Processed Dataset"
              subtitle="Original features + Reconstruction_error"
              right={
                processed ? (
                  <a
                    href={api.processedDownloadUrl()}
                    className="btn btn-ghost"
                    download
                  >
                    <Download size={16} /> Download CSV
                  </a>
                ) : null
              }
            />
            {dataset && !processed && !processedError ? (
              <div className="mt-6 flex justify-center"><Spinner /></div>
            ) : !processed ? (
              <div className="mt-6">
                <EmptyState
                  icon={<Layers size={36} />}
                  title="No processed dataset yet"
                  description="Train the model to generate the Reconstruction_error feature. The augmented dataset will appear here for inspection and download."
                />
              </div>
            ) : (
              <div className="mt-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <MiniStat label="Rows" value={processed.rows?.toLocaleString()} />
                  <MiniStat label="Features" value={processed.feature_columns?.length} />
                  <MiniStat
                    label="Reconstruction_error"
                    value={processed.has_reconstruction_error ? "Generated" : "Missing"}
                  />
                  <MiniStat label="File" value={processed.filename} />
                </div>
                <div className="mt-4 overflow-x-auto rounded-xl border border-ink-700/50">
                  <table className="data-table">
                    <thead>
                      <tr>
                        {processed.preview?.columns?.map((c) => (
                          <th key={c}>
                            {c === "Reconstruction_error" ? (
                              <span className="text-sentinel">{c}</span>
                            ) : (
                              c
                            )}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {processed.preview?.preview?.map((row, i) => (
                        <tr key={i}>
                          {row.map((cell, j) => (
                            <td key={j} className="font-mono text-[11px]">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 flex items-center gap-2 text-[11px] text-haze">
                  <Database size={13} /> Showing a preview of the processed dataset.
                </p>
              </div>
            )}
          </Card>
        </section>
      )}
    </Layout>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-lg border border-ink-700/50 bg-ink-850/40 px-3 py-2.5">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-haze">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold tabular-nums text-fog">{value}</p>
    </div>
  );
}
