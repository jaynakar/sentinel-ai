import ChartCard from "./ChartCard";

export default function RiskFactorsCard() {
    const features = [
        {
            icon: "💰",
            name: "Amount",
            value: 0.42,
            description:
                "The transaction amount significantly deviates from the customer's normal spending pattern, increasing its fraud probability.",
        },
        {
            icon: "🧬",
            name: "V14",
            value: 0.31,
            description:
                "The latent feature V14 exhibited anomalous behaviour compared with legitimate transactions.",
        },
        {
            icon: "⚡",
            name: "V10",
            value: 0.24,
            description:
                "V10 was identified as one of the strongest contributors to the final fraud prediction.",
        },
        {
            icon: "🧠",
            name: "V17",
            value: 0.18,
            description:
                "V17 demonstrated suspicious feature interactions commonly associated with fraudulent activity.",
        },
        {
            icon: "🕒",
            name: "Time",
            value: 0.11,
            description:
                "The transaction occurred during an unusual activity window, slightly increasing the overall risk score.",
        },
    ];


    const maxValue = Math.max(
                ...features.map((feature) => feature.value)
            );



    const getImpact = (value) => {
        if (value >= 0.35)
            return {
                text: "HIGH",
                color: "bg-red-500/15 text-red-300 border-red-500/20",
            };

        if (value >= 0.20)
            return {
                text: "MEDIUM",
                color: "bg-amber-500/15 text-amber-300 border-amber-500/20",
            };

        return {
            text: "LOW",
            color: "bg-blue-500/15 text-blue-300 border-blue-500/20",
        };
    };


    return (
        <ChartCard
        title="Top Risk Factors"
        description="Features with the highest impact on fraud prediction"
        >

            {features.map((feature) => {

            const impact = getImpact(feature.value);

            return (

                <div
                    key={feature.name}
                    className="
                        group
                        space-y-2
                        rounded-xl
                        p-2
                        transition-all
                        duration-300
                        hover:bg-slate-800/40
                        hover:-translate-y-1
                        hover:shadow-lg
                        hover:shadow-cyan-500/10
                        hover:border-cyan-400/30
                    "
                >

                {/* Header */}
                <div className="flex items-center justify-between">

                    <div className="flex items-center gap-2">

                        <span className="text-lg">
                            {feature.icon}
                        </span>

                        <span className="text-sm font-semibold tracking-wide text-white">
                            {feature.name}
                        </span>

                    </div>

                <div className="flex items-center gap-2">

                    <div
                        className={`
                            rounded-full
                            border
                            px-2
                            py-1
                            text-[10px]
                            font-bold
                            ${impact.color}
                        `}
                    >
                        {impact.text}
                    </div>

                    <div
                        className="
                            rounded-full
                            border
                            border-cyan-500/20
                            bg-cyan-500/10
                            px-3
                            py-1
                        "
                    >
                        <span className="text-xs font-semibold text-cyan-300">
                            +{feature.value.toFixed(2)}
                        </span>
                    </div>

                </div>

                </div>


                    {/* Track */}
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">

                        {/* Fill */}
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-1000"
                            style={{
                                width: `${(feature.value / maxValue) * 100}%`,
                            }}
                        />

                    </div>

                    <div
                        className="
                            overflow-hidden
                            max-h-0
                            opacity-0
                            transition-all
                            duration-300
                            group-hover:max-h-40
                            group-hover:opacity-100
                        "
                    >

                        <div
                            className="
                                mt-3
                                rounded-xl
                                border
                                border-cyan-500/20
                                bg-gradient-to-r
                                from-cyan-500/5
                                to-blue-500/5
                                p-4
                                shadow-lg
                                shadow-cyan-500/5
                            "
                        >

                            <div className="flex items-center gap-2">

                                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-cyan-500/15">

                                    🤖

                                </div>

                                <div>

                                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
                                        AI Insight
                                    </p>

                                </div>

                            </div>

                            <p className="mt-3 text-sm leading-relaxed text-slate-300">
                                {feature.description}
                            </p>

                        </div>

                    </div>

                </div>

            );

        })}

        </ChartCard>
    );
}