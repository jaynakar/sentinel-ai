import { Sparkles } from "lucide-react";

export default function ExecutiveSummary() {
    return (

        <section
            className="
                mt-8
                rounded-3xl
                border
                border-cyan-500/20
                bg-slate-900/60
                backdrop-blur-xl
                p-8
            "
        >

            <div className="flex items-center gap-3">

                <div className="rounded-xl bg-cyan-500/20 p-3">
                    <Sparkles className="text-cyan-300" size={22} />
                </div>

                <div>

                    <p className="text-xs tracking-[0.35em] uppercase text-cyan-300">
                        Executive Summary
                    </p>

                    <h2 className="mt-1 text-2xl font-bold text-white">
                        AI Investigation Overview
                    </h2>

                </div>

            </div>

            <div
                className="
                    mt-8
                    rounded-2xl
                    border
                    border-slate-700
                    bg-slate-950/40
                    p-7
                "
            >

                <p className="leading-9 text-lg text-slate-300">

                    Sentinel AI identified{" "}

                    <span className="font-bold text-white">
                        Transaction TXN-10482
                    </span>

                    {" "}as a{" "}

                    <span className="font-bold text-red-400">
                        Critical Fraud
                    </span>

                    {" "}with an overall confidence of{" "}

                    <span className="font-bold text-cyan-300">
                        99.8%
                    </span>.

                    The Hybrid Autoencoder detected abnormal latent-space
                    behaviour while the XGBoost classifier confirmed the
                    anomaly using reconstruction error and feature
                    importance analysis.

                    Based on these findings, Sentinel AI recommends
                    immediate transaction blocking and manual fraud review.

                </p>

            </div>

        </section>

    );
}