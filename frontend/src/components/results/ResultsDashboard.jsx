import StatusIcon from "../common/StatusIcon";

export default function ResultsDashboard() {
  return (
    <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-10">

      <div className="flex flex-col items-center">

        <StatusIcon state="success" ariaLabel="Sentinel AI analysis complete" />

        <h2 className="mt-6 text-3xl font-bold text-white">
          Analysis Complete
        </h2>

        <p className="mt-2 text-slate-400">
          Sentinel AI successfully analyzed your transaction dataset.
        </p>

      </div>

    </section>
  );
}
