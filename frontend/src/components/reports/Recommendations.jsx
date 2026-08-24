import { useInvestigation } from "../../hooks/useInvestigation";


export default function Recommendations() {

    const { scenario } = useInvestigation();

    const colors = scenario.appearance.colors;

    const recommendation = scenario.recommendations;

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
                    Recommended Actions
                </p>

                <h2
                    className="
                        mt-3
                        text-5xl
                        font-black
                        text-white
                    "
                >
                    AI Response Plan
                </h2>

                <p
                    className="
                        mt-5
                        max-w-3xl
                        text-lg
                        leading-8
                        text-slate-400
                    "
                >
                    Sentinel AI generated a prioritized response plan based on the fraud probability, evidence collected and overall business risk.
                </p>

            </div>

            <div
                className="
                    p-8
                "
            >
                <div
                    className={`
                        rounded-3xl
                        border
                        ${colors.actionCardBorder}
                        ${colors.actionCardBackground}

                        p-8

                        transition-all
                        duration-300

                        ${colors.actionCardHover}
                    `}
                >

                    <h3
                        className="
                            text-3xl
                            font-black
                            text-white
                        "
                    >

                        {recommendation.title}

                    </h3>

                    <p
                        className="
                            mt-5
                            max-w-2xl
                            text-lg
                            leading-8
                            text-slate-400
                        "
                    >

                        {recommendation.description}

                    </p>

                    <div
                        className="
                            mt-8
                            grid
                            gap-6

                            sm:grid-cols-3
                        "
                    >

                        <div>

                            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">

                                Priority

                            </p>

                            <h4
                                className={`
                                    mt-2
                                    text-xl
                                    font-bold
                                    ${colors.actionText}
                                `}
                            >

                                {recommendation.priority}

                            </h4>

                        </div>

                        <div>

                            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">

                                Status

                            </p>

                            <h4
                                className={`
                                    mt-2
                                    text-xl
                                    font-bold
                                    ${colors.actionText}
                                `}
                            >
                                {recommendation.status}
                            </h4>

                        </div>

                        <div>

                            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">

                                ETA

                            </p>

                            <h4
                                className={`
                                    mt-2
                                    text-xl
                                    font-bold
                                    ${colors.actionText}
                                `}
                            >
                                {recommendation.eta}
                            </h4>

                        </div>
                        
                    </div>


                    <button
                        className={`
                            mt-10

                            rounded-xl

                            px-8
                            py-4

                            font-bold
                            text-white

                            transition-all
                            duration-300

                            ${colors.actionButton}
                            ${colors.actionButtonHover}
                        `}
                    >

                        {recommendation.button}

                    </button>

                </div>

            </div>

        </section>

    );

}