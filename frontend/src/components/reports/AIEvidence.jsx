import {
    Activity,
    BarChart3,
    DollarSign,
    Layers3,
} from "lucide-react";

import { useInvestigation } from "../../hooks/useInvestigation";


const confidenceConfig = {

    HIGH: {

        badge:
            "bg-red-500/15 text-red-400 border border-red-500/30",

        label:
            "Primary Evidence",

    },

    MEDIUM: {

        badge:
            "bg-amber-500/15 text-amber-300 border border-amber-500/30",

        label:
            "Supporting Evidence",

    },

    LOW: {

        badge:
            "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30",

        label:
            "Contextual Evidence",

    },

};


const iconMap = {
    Activity,
    BarChart3,
    DollarSign,
    Layers3,
};

export default function AIEvidence(){

    const { scenario } = useInvestigation();

    const evidences = scenario.evidence;

    const colors = scenario.appearance.colors;


    return(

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

            <div
                className="
                    border-b
                    border-slate-800
                    px-8
                    py-7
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
                    INVESTIGATION EVIDENCE
                </p>

                <h2
                    className="
                        mt-2
                        text-4xl
                        font-bold
                        text-white
                    "
                >
                    Evidence Collected During Investigation
                </h2>

                <p
                    className="
                        mt-3
                        text-slate-400
                        max-w-3xl
                    "
                >
                    AI-generated model evidence supporting the final investigation outcome.
                </p>

            </div>

            <div
                className="
                    grid
                    gap-6
                    p-8

                    md:grid-cols-2
                "
            >
                {evidences.map((item) => {

                    const Icon = iconMap[item.icon];

                    const config = confidenceConfig[item.confidence];

                    return (

                        <div
                            key={item.title}
                            className="
                                rounded-3xl
                                border
                                border-slate-800
                                bg-slate-900/40
                                p-8

                                transition-all
                                duration-300

                                hover:border-cyan-500/30
                                hover:bg-slate-900
                            "
                        >
                            

                            {/* Top */}
                            <div className="flex items-center justify-between">

                                <div
                                    className={`
                                        flex
                                        h-14
                                        w-14
                                        items-center
                                        justify-center

                                        rounded-full

                                        border

                                        ${colors.evidenceIcon}

                                        bg-slate-950
                                    `}
                                >

                                    <Icon
                                        size={24}
                                        className="text-cyan-300"
                                    />

                                </div>

                                <span
                                    className={`
                                        rounded-full
                                        px-3
                                        py-1
                                        text-xs
                                        font-bold
                                        ${config.badge}
                                    `}
                                >
                                    {item.confidence}
                                </span>

                            </div>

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


                            {/* Description */}
                            <p
                                className="
                                    mt-4

                                    leading-8

                                    text-slate-400
                                "
                            >

                                {item.description}

                            </p>


                            {/* Footer */}
                            <div
                                className="
                                    mt-8

                                    flex

                                    items-center

                                    justify-between
                                "
                            >

                                <span
                                    className="
                                        text-sm
                                        text-cyan-300
                                    "
                                >

                                    {config.label}

                                </span>

                            </div>


                        </div>

                    );

                })}

            </div>

        </section>

    );

}