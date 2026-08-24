import { useInvestigation } from "../../hooks/useInvestigation";
import { Brain } from "lucide-react";

export default function InvestigationSummary() {

    const {

        report,

        scenario,

    } = useInvestigation();

    const colors = scenario.appearance.colors;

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
                    {scenario.summary.narrative}
                </p>

                <div
                    className="
                        mt-10
                        grid
                        gap-6
                        md:grid-cols-3
                    "
                >

                    {scenario.summary.findings.map((item) => {

                        const Icon = item.icon;

                        return (

                            <div
                                key={item.title}
                                className="
                                    rounded-2xl
                                    border
                                    border-slate-800
                                    bg-slate-950/40
                                    p-6
                                "
                            >

                                <Icon
                                    className={colors.icon}
                                    size={24}
                                />

                                {/* Category */}

                                <p
                                    className="
                                        mt-5
                                        text-xs
                                        font-semibold
                                        uppercase
                                        tracking-[0.25em]
                                        text-cyan-300
                                    "
                                >
                                    {item.category}
                                </p>

                                {/* Title */}

                                <h3
                                    className="
                                        mt-2
                                        text-2xl
                                        font-bold
                                        text-white
                                    "
                                >
                                    {item.title}
                                </h3>

                                <p
                                    className="
                                        mt-3
                                        leading-7
                                        text-slate-400
                                    "
                                >
                                    {item.description}
                                </p>

                            </div>

                        );

                    })}

                </div>

            </div>

        </section>

    );

}