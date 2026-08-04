import ChartCard from "./ChartCard";


export default function InvestigationReport() {
    return (
        <ChartCard
            title="Investigation Report"
            description="AI-generated executive summary of the analysis"
        >
            <div className="space-y-6">

                {/* AI Summary */}

                <div className="rounded-2xl border border-cyan-500/20 bg-gradient-to-r from-cyan-500/5 to-blue-500/5 p-5">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500/15 text-xl">
                            🤖
                        </div>

                        <div>

                            <h3 className="font-semibold text-white">
                                AI Generated Summary
                            </h3>

                            <p className="text-xs text-slate-400">
                                Explainable Investigation Report
                            </p>

                        </div>

                    </div>

                    <p className="mt-5 leading-8 text-slate-300">

                        Sentinel AI analyzed
                        <span className="font-semibold text-cyan-300">
                            {" "}1,247 transactions{" "}
                        </span>

                        and detected

                        <span className="font-semibold text-red-400">
                            18 suspicious transactions
                        </span>

                        requiring further investigation.

                        Most anomalies were influenced by unusually high transaction
                        amounts together with abnormal latent feature behaviour,
                        particularly V14 and V10.

                        Overall model confidence remained

                        <span className="font-semibold text-emerald-400">
                            {" "}99.2%
                        </span>

                        indicating highly reliable predictions.

                        Immediate review is recommended for transactions
                        categorized as Critical Risk.

                    </p>

                </div>

                {/* Bottom Stats */}

                <div className="grid gap-4 md:grid-cols-3">

                    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">

                        <p className="text-xs uppercase tracking-wider text-slate-500">
                            Confidence
                        </p>

                        <p className="mt-2 text-2xl font-bold text-emerald-400">
                            99.2%
                        </p>

                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">

                        <p className="text-xs uppercase tracking-wider text-slate-500">
                            Model
                        </p>

                        <p className="mt-2 text-lg font-semibold text-white">
                            Hybrid Framework
                        </p>

                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">

                        <p className="text-xs uppercase tracking-wider text-slate-500">
                            Status
                        </p>

                        <p className="mt-2 text-lg font-semibold text-cyan-300">
                            Analysis Complete
                        </p>

                    </div>

                </div>

            </div>

        </ChartCard>
    );
}