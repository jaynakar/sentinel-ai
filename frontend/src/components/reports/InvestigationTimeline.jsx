import {
  Inbox,
  ScanSearch,
  Brain,
  Activity,
  Cpu,
  ShieldAlert,
  BadgeCheck,
} from "lucide-react";

export default function InvestigationTimeline() {


    const timeline = [
        {
            icon: Inbox,
            title: "Transaction Received",
            time: "02:14:01",
        },
        {
            icon: ScanSearch,
            title: "Feature Scaling",
            time: "11 ms",
        },
        {
            icon: Brain,
            title: "Autoencoder Analysis",
            time: "48 ms",
        },
        {
            icon: Activity,
            title: "Reconstruction Error",
            time: "0.4721",
        },
        {
            icon: Cpu,
            title: "Hybrid Features",
            time: "31 Features",
        },
        {
            icon: ShieldAlert,
            title: "XGBoost Prediction",
            time: "99.8%",
        },
        {
            icon: BadgeCheck,
            title: "Fraud Confirmed",
            time: "Critical",
        },
        ];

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
                Complete execution flow of Sentinel AI from transaction
                ingestion to final fraud confirmation.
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
                                            ? "border-red-500/40 shadow-red-500/30"
                                            : "border-cyan-500/30 shadow-cyan-500/10"
                                    }

                                    bg-slate-950

                                    shadow-lg

                                    transition-all
                                    duration-300

                                    hover:scale-110
                                `}
                            >

                                <Icon
                                    size={24}
                                    className={
                                        index === timeline.length - 1
                                            ? "text-red-400"
                                            : "text-cyan-300"
                                    }
                                />
                                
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