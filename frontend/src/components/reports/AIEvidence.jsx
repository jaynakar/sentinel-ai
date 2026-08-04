import {
    CreditCard,
    MapPin,
    Laptop,
    Store,
} from "lucide-react";

const confidenceConfig = {

    HIGH: {

        badge:
            "bg-red-500/15 text-red-400 border border-red-500/30",

        icon:
            "border-red-500/30 shadow-red-500/20",

        label:
            "Primary Evidence",

    },

    MEDIUM: {

        badge:
            "bg-amber-500/15 text-amber-300 border border-amber-500/30",

        icon:
            "border-amber-500/30 shadow-amber-500/20",

        label:
            "Supporting Evidence",

    },

    LOW: {

        badge:
            "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30",

        icon:
            "border-cyan-500/30 shadow-cyan-500/20",

        label:
            "Contextual Evidence",

    },

};

export default function AIEvidence(){

    const evidences = [
        {
            icon: CreditCard,
            category:"BEHAVIOUR",
            title:"Amount Anomaly",

            description:
                "Transaction amount exceeded the customer's normal spending behaviour by 571%.",

            confidence: "HIGH",

            color: "red",
        },

        {
            icon: Store,
            category:"MERCHANT",
            title: "Merchant Analysis",

            description:
                "Merchant category belongs to a historically high-risk segment.",

            confidence: "MEDIUM",

            color: "amber",
        },

        {
            icon: Laptop,
            category:"DEVICE",
            title: "Device Fingerprint",

            description:
                "Browser fingerprint has never been observed for this account.",

            confidence: "HIGH",

            color: "red",
        },

        {
            icon: MapPin,
            category:"LOCATION",
            title: "Location Behaviour",

            description:
                "Transaction originated from a new geographical region.",

            confidence: "LOW",

            color: "cyan",
        },


    ];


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
                    AI-generated behavioural, transactional and contextual evidence supporting the final fraud decision.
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

                    const Icon = item.icon;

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

                                        ${config.icon}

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