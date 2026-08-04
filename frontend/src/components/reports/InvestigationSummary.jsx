import { Brain, AlertTriangle, ShieldAlert } from "lucide-react";

export default function InvestigationSummary() {

    return (

        <section
            className="
                mt-10
                rounded-3xl
                border
                border-slate-800
                bg-slate-900/40
                backdrop-blur-xl
                overflow-hidden
            "
        >

            {/* Header */}

            <div
                className="
                    flex
                    items-center
                    justify-between
                    border-b
                    border-slate-800
                    px-8
                    py-6
                "
            >

                <div className="flex items-center gap-4">

                    <div
                        className="
                            rounded-2xl
                            bg-cyan-500/10
                            p-3
                            text-cyan-300
                        "
                    >
                        <Brain size={24} />
                    </div>

                    <div>

                        <p
                            className="
                                text-xs
                                uppercase
                                tracking-[0.35em]
                                text-cyan-300
                            "
                        >
                            Investigation Summary
                        </p>

                        <h2
                            className="
                                mt-1
                                text-2xl
                                font-bold
                                text-white
                            "
                        >
                            AI Investigation Overview
                        </h2>

                    </div>

                </div>

            </div>

            {/* Body */}

            <div className="p-8">

                <p
                    className="
                        text-lg
                        leading-9
                        text-slate-300
                    "
                >

                    Sentinel AI analysed

                    <span className="font-semibold text-white">
                        {" "}Transaction TXN-10482{" "}
                    </span>

                    using the

                    <span className="font-semibold text-cyan-300">
                        {" "}Hybrid Autoencoder + XGBoost{" "}
                    </span>

                    fraud detection framework.

                    The transaction was classified as

                    <span className="font-semibold text-red-400">
                        {" "}Critical Fraud{" "}
                    </span>

                    with an overall confidence of

                    <span className="font-semibold text-cyan-300">
                        {" "}99.8%.
                    </span>

                </p>

                <div
                    className="
                        mt-10
                        grid
                        gap-6
                        md:grid-cols-3
                    "
                >

                    {/* Finding 1 */}

                    <div
                        className="
                            rounded-2xl
                            border
                            border-slate-800
                            bg-slate-950/40
                            p-6
                        "
                    >

                        <AlertTriangle
                            className="text-red-400"
                            size={24}
                        />

                        <h3
                            className="
                                mt-5
                                text-lg
                                font-semibold
                                text-white
                            "
                        >
                            High Risk Behaviour
                        </h3>

                        <p
                            className="
                                mt-3
                                leading-7
                                text-slate-400
                            "
                        >
                            Transaction amount exceeded
                            expected customer spending
                            behaviour and triggered
                            anomaly detection.
                        </p>

                    </div>

                    {/* Finding 2 */}

                    <div
                        className="
                            rounded-2xl
                            border
                            border-slate-800
                            bg-slate-950/40
                            p-6
                        "
                    >

                        <Brain
                            className="text-cyan-300"
                            size={24}
                        />

                        <h3
                            className="
                                mt-5
                                text-lg
                                font-semibold
                                text-white
                            "
                        >
                            Explainable AI
                        </h3>

                        <p
                            className="
                                mt-3
                                leading-7
                                text-slate-400
                            "
                        >
                            Latent feature anomalies and
                            reconstruction error strongly
                            influenced the model decision.
                        </p>

                    </div>

                    {/* Finding 3 */}

                    <div
                        className="
                            rounded-2xl
                            border
                            border-slate-800
                            bg-slate-950/40
                            p-6
                        "
                    >

                        <ShieldAlert
                            className="text-emerald-400"
                            size={24}
                        />

                        <h3
                            className="
                                mt-5
                                text-lg
                                font-semibold
                                text-white
                            "
                        >
                            Recommended Action
                        </h3>

                        <p
                            className="
                                mt-3
                                leading-7
                                text-slate-400
                            "
                        >
                            Immediately block the
                            transaction and initiate
                            manual fraud verification.
                        </p>

                    </div>

                </div>

            </div>

        </section>

    );

}