const actions = [

    {
        title: "Block Transaction",
        description:
            "Immediately prevent authorization of this transaction to minimise financial loss.",
        priority: "Critical",
        status: "Pending",
        eta: "Immediate",
        button: "Execute Action",
    },

    {
        title: "Customer Verification",
        description:
            "Contact the cardholder using registered communication channels.",
        priority: "High",
        status: "Pending",
        eta: "15 min",
        button: "Begin Verification",
    },

    {
        title: "Manual Investigation",
        description:
            "Assign the case to a fraud analyst for detailed review.",
        priority: "Medium",
        status: "Required",
        eta: "30 min",
        button: "Open Case",
    },

    {
        title: "Compliance Report",
        description:
            "Generate an audit trail and regulatory documentation.",
        priority: "Low",
        status: "Optional",
        eta: "1 hour",
        button: "Generate Report",
    },

];


export default function Recommendations() {

    const primaryAction = actions[0];

    const secondaryActions = actions.slice(1);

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
                    className="
                        rounded-3xl
                        border
                        border-red-500/20
                        bg-gradient-to-br
                        from-red-950/30
                        to-slate-950

                        p-8

                        transition-all
                        duration-300

                        hover:border-red-500/40
                    "
                >

                    <h3
                        className="
                            text-3xl
                            font-black
                            text-white
                        "
                    >

                        {primaryAction.title}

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

                        {primaryAction.description}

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
                                className="
                                    mt-2
                                    text-xl
                                    font-bold
                                    text-red-400
                                "
                            >

                                {primaryAction.priority}

                            </h4>

                        </div>

                        <div>

                            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">

                                Status

                            </p>

                            <h4
                                className="
                                    mt-2
                                    text-xl
                                    font-bold
                                    text-red-400
                                "
                            >

                                {primaryAction.status}

                            </h4>

                        </div>

                        <div>

                            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">

                                ETA

                            </p>

                            <h4
                                className="
                                    mt-2
                                    text-xl
                                    font-bold
                                    text-red-400
                                "
                            >

                                {primaryAction.eta}

                            </h4>

                        </div>
                        
                    </div>


                    <button
                        className="
                            mt-10

                            rounded-xl

                            bg-red-500

                            px-8
                            py-4

                            font-bold
                            text-white

                            transition-all
                            duration-300

                            hover:bg-red-400
                            hover:shadow-lg
                            hover:shadow-red-500/30
                        "
                    >

                        {primaryAction.button}

                    </button>

                </div>

            </div>

        </section>

    );

}