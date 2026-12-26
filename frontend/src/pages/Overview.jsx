import { Link } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  Waves,
  Layers,
  ShieldCheck,
  Activity,
} from "lucide-react";
import Layout from "../components/common/Layout";
import Logo from "../components/common/Logo";
import { Card, Badge } from "../components/common/primitives";

const STEPS = [
  {
    icon: Layers,
    title: "1 · Ingest & Validate",
    body: "Upload the original creditcard.csv. Sentinel validates schema, types, missing values and duplicates — then separates features from the Class target with zero leakage.",
  },
  {
    icon: BrainCircuit,
    title: "2 · Autoencoder",
    body: "An Autoencoder is trained on legitimate transactions only, learning the reconstruction patterns of normal behaviour.",
  },
  {
    icon: Waves,
    title: "3 · Reconstruction Error",
    body: "Each transaction's reconstruction error is computed automatically and appended as a new final feature column: Reconstruction_error.",
  },
  {
    icon: ShieldCheck,
    title: "4 · XGBoost",
    body: "XGBoost classifies fraud using the augmented matrix — original features plus Reconstruction_error — for detection of known and anomalous patterns.",
  },
];

export default function Overview() {
  return (
    <Layout title="Overview" subtitle="Hybrid financial fraud intelligence">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-ink-700/50 surface-raised p-8 sm:p-12">
        <div className="absolute inset-0 -z-0 opacity-60">
          <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-sentinel/10 blur-3xl" />
          <div className="absolute right-0 top-10 h-56 w-56 rounded-full bg-aurora/10 blur-3xl" />
        </div>
        <div className="relative max-w-3xl">
          <Badge tone="cyan">Hybrid AI · Explainable · Real-time</Badge>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl">
            Detect. Explain. Protect.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-mist">
            Sentinel AI is a financial fraud detection platform that fuses an
            Autoencoder's anomaly detection with XGBoost classification —
            turning reconstruction error into a powerful signal that catches
            both known and unseen fraud patterns.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/dataset" className="btn btn-primary">
              Start a dataset <ArrowRight size={16} />
            </Link>
            <Link to="/dashboard" className="btn btn-ghost">
              Open dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Methodology */}
      <section className="mt-10">
        <div className="section-rule mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sentinel/80">
            The methodology
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {STEPS.map((s) => (
            <Card key={s.title} className="p-6 transition hover:border-sentinel/30">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sentinel/30 bg-sentinel/10 text-sentinel">
                  <s.icon size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-mist">
                    {s.body}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Why reconstruction error */}
      <section className="mt-10">
        <Card className="p-8">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sentinel/80">
                Why reconstruction error matters
              </p>
              <h2 className="mt-2 text-xl font-semibold text-white">
                An anomaly signal that supervised models miss
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-mist">
                Fraud is extremely rare, so a model trained only on labels
                struggles to recognise novel attack patterns. The Autoencoder
                never sees fraud — it learns what legitimacy looks like. When a
                transaction deviates from that learned normality, its
                reconstruction error spikes. That error becomes a feature
                XGBoost can exploit, letting the system flag anomalies it has
                never been explicitly trained on.
              </p>
            </div>
            <div className="flex justify-center">
              <Logo size={120} />
            </div>
          </div>
        </Card>
      </section>

      {/* Quick stats strip */}
      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Feature pipeline", value: "31 hybrid features" },
          { label: "Anomaly signal", value: "Reconstruction_error" },
          { label: "Classifier", value: "XGBoost" },
          { label: "Explainability", value: "SHAP" },
        ].map((s) => (
          <Card key={s.label} className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-haze">
              {s.label}
            </p>
            <p className="mt-2 text-lg font-semibold text-sentinel">{s.value}</p>
          </Card>
        ))}
      </section>

      <div className="mt-10 flex items-center justify-center">
        <Link to="/dataset" className="btn btn-primary">
          <Activity size={16} /> Upload a dataset to begin
        </Link>
      </div>
    </Layout>
  );
}
