import { useInvestigation } from "../../hooks/useInvestigation";

export default function ReportHeader() {

    const {

        report,

        scenario,

    } = useInvestigation();

    const alert = scenario.alert;

    const appearance = scenario.appearance;

    const colors = appearance.colors;

    const Icon = appearance.icon;
    
    const reportInfo = [
        {
            title: "Case ID",
            value: "TXN-10482",
            type: "text",
        },
        {
            title: "Status",
            value: "Critical Fraud",
            type: "status",
        },
        {
            title: "Confidence",
            value: "99.8%",
            type: "confidence",
        },
        {
            title: "Model",
            value: "Hybrid Autoencoder + XGBoost",
            type: "model",
        },
        {
            title: "Generated",
            value: "01 Aug 2026",
            type: "text",
        },
        {
            title: "Report ID",
            value: "SNT-260801",
            type: "text",
        },
    ];

    return (

        <section
            className="
                relative
                overflow-hidden
                rounded-3xl
                border
                border-cyan-500/20
                bg-slate-900/60
                backdrop-blur-xl
                p-12
            "
        >

            <p
            className="
            text-cyan-300
            uppercase
            tracking-[0.45em]
            text-sm
            font-semibold
            ">
                Sentinel AI
            </p>

            <h1
            className="
            mt-4
            text-6xl
            font-black
            leading-tight
            text-white
            max-w-4xl
            ">
                {scenario.hero.reportTitle}
            </h1>

            <p
            className="
            mt-6
            max-w-3xl
            text-xl
            leading-9
            text-slate-400
            ">
                AI-generated explainable fraud investigation
                using Hybrid Autoencoder + XGBoost Framework.
            </p>


            <div
            className={`
            mt-10
            rounded-2xl
            border
            ${colors.border}
            ${colors.background}
            px-6
            py-5
            `}
            >

                <div className="flex items-center gap-3">

                    <Icon
                        size={22}
                        className={colors.title}
                    />

                    <p
                        className={`
                            ${colors.title}
                            font-bold
                            uppercase
                            tracking-widest
                        `}
                    >
                        {alert.title}
                    </p>

                </div>

                <p className="mt-2 text-white text-lg">

                    {alert.heading}

                </p>

                <p className="mt-1 text-slate-400">

                    {alert.description}

                </p>

            </div>


            <div
                className="
                    mt-10
                    overflow-hidden
                    rounded-2xl
                    border
                    border-slate-800
                    bg-slate-900/40

                    transition-all
                    duration-300

                    hover:border-cyan-500/30
                    hover:bg-slate-900/60
                "
            >

                <div
                    className="
                        grid
                        grid-cols-4
                        divide-x
                        divide-slate-800
                    "
                >

                    <div className="p-6">

                    <p
                        className="
                            text-xs
                            uppercase
                            tracking-[0.25em]
                            text-slate-500
                        "
                    >
                        Transaction
                    </p>

                    <h3
                        className="
                            mt-3
                            text-xl
                            font-bold
                            text-white
                            tracking-wide
                        "
                    >
                        TXN-10482
                    </h3>

                </div>

                <div className="p-6">

                    <p
                        className="
                            text-xs
                            uppercase
                            tracking-[0.25em]
                            text-slate-500
                        "
                    >
                        Amount
                    </p>

                    <h3
                        className="
                            mt-3
                            text-xl
                            font-bold
                            text-white
                            tracking-wide
                        "
                    >
                        $2,145.60
                    </h3>

                </div>

                <div className="p-6">

                    <p
                        className="
                            text-xs
                            uppercase
                            tracking-[0.25em]
                            text-slate-500
                        "
                    >
                        🧠 Detection Engine
                    </p>

                    <h3
                        className="
                            mt-3
                            text-xl
                            font-bold
                            text-white
                            tracking-wide
                        "
                    >
                        Hybrid Autoencoder
                        + XGBoost
                    </h3>

                </div>

                <div className="p-6">

                    <p
                        className="
                            text-xs
                            uppercase
                            tracking-[0.25em]
                            text-slate-500
                        "
                    >
                        📅 Generated
                    </p>

                    <h3
                        className="
                            mt-3
                            text-xl
                            font-bold
                            text-white
                            tracking-wide
                        "
                    >
                        01 Aug 2026
                        02:14 UTC
                    </h3>

                </div>

                </div>

            </div>

        </section>

    );

}