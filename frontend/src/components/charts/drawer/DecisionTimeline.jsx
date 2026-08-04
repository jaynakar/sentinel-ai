const timeline = [
    {
        icon: "📥",
        title: "Transaction Received",
        subtitle: "12:42:13",
        color: "bg-emerald-400",
    },

    {
        icon: "⚡",
        title: "Feature Scaling",
        subtitle: "Normalization Complete",
        color: "bg-cyan-400",
    },

    {
        icon: "🧠",
        title: "Autoencoder Analysis",
        subtitle: "Pattern Checked",
        color: "bg-purple-400",
    },

    {
        icon: "📊",
        title: "Reconstruction Error",
        subtitle: "0.4721",
        color: "bg-amber-400",
    },

    {
        icon: "🔀",
        title: "Hybrid Feature Created",
        subtitle: "31 Features",
        color: "bg-blue-400",
    },

    {
        icon: "🤖",
        title: "XGBoost Prediction",
        subtitle: "99.8% Confidence",
        color: "bg-cyan-400",
    },

    {
        icon: "🚨",
        title: "Fraud Confirmed",
        subtitle: "Critical Risk",
        color: "bg-red-500",
    },
];

export default function DecisionTimeline() {

    return (

        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-5">

            <div className="mb-6">

                <h3 className="text-lg font-semibold text-cyan-300">
                    AI Decision Timeline
                </h3>

                <p className="text-sm text-slate-400">
                    Hybrid Fraud Detection Pipeline
                </p>

            </div>

            <div className="space-y-6">

                {timeline.map((step, index) => (

                    <div
                        key={step.title}
                        className="flex gap-4"
                    >

                        <div className="flex flex-col items-center">

                            <div
                                className={`
                                    flex
                                    h-8
                                    w-8
                                    items-center
                                    justify-center
                                    rounded-full
                                    ${step.color}
                                    shadow-lg

                                    ${
                                        index === timeline.length - 1
                                            ? "animate-pulse shadow-red-500/70 shadow-xl"
                                            : ""
                                    }
                                `}
                            >
                                {step.icon}
                            </div>

                            {index !== timeline.length - 1 && (

                                <div className="mt-1 h-10 w-px bg-slate-700" />

                            )}

                        </div>

                        <div>

                            <h4
                                className={`
                                    font-semibold

                                    ${
                                        index === timeline.length - 1
                                            ? "text-red-400"
                                            : "text-white"
                                    }
                                `}
                            >

                                {step.title}

                            </h4>

                            <p
                                className={`
                                    text-sm

                                    ${
                                        index === timeline.length - 1
                                            ? "text-red-300"
                                            : "text-slate-400"
                                    }
                                `}
                            >

                                {step.subtitle}

                            </p>

                        </div>

                    </div>

                ))}

            </div>

        </div>

    );

}