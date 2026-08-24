import { useInvestigation } from "../../hooks/useInvestigation";


export default function RiskAssessment() {

    const { scenario } = useInvestigation();

    const colors = scenario.appearance.colors;

    const risk = scenario.risk;

    return (

        <section
            className="
                mt-10
                overflow-hidden
                rounded-3xl
                border
                border-cyan-500/20
                bg-slate-900/60
                backdrop-blur-xl
            "
        >

            <div
                className="
                    border-b
                    border-slate-800
                    p-8
                "
            >

                <p
                    className="
                        text-xs
                        uppercase
                        tracking-[0.35em]
                        text-cyan-300
                    "
                >
                    AI RISK ASSESSMENT
                </p>

                <h2
                    className="
                        mt-3
                        text-5xl
                        font-black
                        text-white
                    "
                >
                    Overall Risk Evaluation
                </h2>

                <p
                    className="
                        mt-4
                        max-w-3xl
                        text-lg
                        leading-8
                        text-slate-400
                    "
                >
                    Sentinel AI combines anomaly detection, supervised learning,
                    behavioural profiling and explainable AI to estimate the
                    overall fraud risk for this transaction.
                </p>


            </div>

            <div
                className="
                    p-10
                "
            >

                <div
                    className="
                    grid
                    gap-10
                    lg:grid-cols-2
                "
                >

                    <div
                        className={`
                        flex
                        flex-col
                        items-center
                        justify-center
                        rounded-3xl
                        border
                        ${colors.riskBorder}
                        bg-gradient-to-b
                        ${colors.riskBackground}
                        to-transparent
                        px-10
                        py-14
                    `}
                    >
                        <p
                            className={`
                            text-xs
                            uppercase
                            tracking-[0.35em]
                            ${colors.riskLabel}
                        `}
                        >

                            Overall Risk

                        </p>

                        <h1
                            className={`
                            mt-6
                            text-8xl
                            font-black
                            ${colors.riskText}
                        `}
                        >

                            {risk.probability}%

                        </h1>

                        <div
                            className={`
                            mt-8
                            rounded-full
                            border
                            ${colors.riskBadgeBorder}
                            ${colors.riskBadgeBackground}
                            px-5
                            py-2
                        `}
                        >
                            <span
                                className={`
                                font-semibold
                                ${colors.riskBadgeText}
                            `}
                            >
                                {risk.label}
                            </span>
                        </div>

                        <div
                            className="
                            mt-8
                            h-2
                            w-full
                            overflow-hidden
                            rounded-full
                            bg-slate-800
                        "
                        >

                            <div
                                style={{
                                    width: `${risk.probability}%`
                                }}
                                className={`
                                h-full
                                rounded-full
                                ${colors.riskBar}
                            `}
                            />

                        </div>

                        <p
                            className="
                            mt-6
                            text-sm
                            leading-7
                            text-slate-500
                        "
                        >

                            {risk.description}

                        </p>

                    </div>


                    <div
                        className="
                        grid
                        gap-6

                        sm:grid-cols-2
                    "
                    >

                        {risk.metrics.map((item) => {

                            return (

                                <div
                                    key={item.title}

                                    className="
                                    rounded-2xl
                                    border
                                    border-slate-800

                                    bg-slate-900/50

                                    p-7

                                    transition-all
                                    duration-300

                                    hover:border-cyan-500/30
                                "
                                >

                                    <p
                                        className="
                                        text-xs
                                        uppercase
                                        tracking-[0.3em]
                                        text-slate-500
                                    "
                                    >

                                        {item.title}

                                    </p>

                                    <h3
                                        className="
                                        mt-5
                                        text-3xl
                                        font-black
                                        text-white
                                    "
                                    >

                                        {item.value}

                                    </h3>

                                    <p
                                        className="
                                        mt-3
                                        text-sm
                                        text-cyan-300
                                    "
                                    >

                                        {item.subtitle}

                                    </p>

                                </div>

                            );

                        })}

                    </div>


                </div>


            </div>

        </section>

    );

}