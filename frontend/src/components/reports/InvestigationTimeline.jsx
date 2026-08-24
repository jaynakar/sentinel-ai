import { useInvestigation } from "../../hooks/useInvestigation";


export default function InvestigationTimeline() {

    const {
        scenario,
    } = useInvestigation();

    const timeline = scenario.timeline;

    const ScenarioIcon = scenario.appearance.icon;

    const colors = scenario.appearance.colors;

    return (

        <section
        className="
            mt-10
            rounded-3xl
            border
            border-cyan-500/20
            bg-slate-900/60
            backdrop-blur-xl
            overflow-hidden
        "
        >
            {/* Header */}

            <div className="px-8 py-7 border-b border-slate-800">

                <p className="text-cyan-300 text-xs tracking-[0.35em] uppercase">
                Investigation Timeline
                </p>

                <h2 className="mt-2 text-3xl font-bold text-white">
                AI Decision Pipeline
                </h2>

                <p className="mt-3 text-slate-400 max-w-2xl">
                    {scenario.summary.timelineDescription}
                </p>

            </div>

            <div className="px-8 py-10">

                <div
                    className="
                    grid
                    grid-cols-7
                    gap-4
                    "
                >

                    {timeline.map((step, index) => {

                    const Icon = step.icon;

                    return (

                        <div
                        key={step.title}
                        className="relative flex flex-col items-center text-center"
                        >

                            {index !== timeline.length - 1 && (

                                <div
                                    className="
                                        absolute
                                        top-7
                                        left-1/2
                                        w-full
                                        h-[2px]
                                        bg-slate-700
                                        -z-10
                                    "
                                />

                            )}

                            <div
                                className={`
                                    relative
                                    z-10

                                    flex
                                    h-16
                                    w-16
                                    items-center
                                    justify-center

                                    rounded-full
                                    border

                                    ${
                                        index === timeline.length - 1
                                            ? `${colors.border} ${colors.glow}`
                                            : "border-cyan-500/30 shadow-cyan-500/10"
                                    }

                                    bg-slate-950

                                    shadow-lg

                                    transition-all
                                    duration-300

                                    hover:scale-110
                                `}
                            >

                                {index === timeline.length - 1 ? (
                                    <ScenarioIcon
                                        size={24}
                                        className={colors.title}
                                    />
                                ) : (
                                    <Icon
                                        size={24}
                                        className="text-cyan-300"
                                    />
                                )}
                                
                            </div>

                            <h4
                                className="
                                mt-5
                                text-sm
                                font-semibold
                                text-white
                                "
                            >
                                {step.title}
                            </h4>

                            <p
                                className="
                                mt-2
                                text-xs
                                text-slate-400
                                "
                            >
                                {step.time}
                            </p>

                        </div>

                    );

                    })}

                </div>

            </div>

        </section>
    );
}