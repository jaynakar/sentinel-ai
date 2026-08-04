import TransactionOverview from "./drawer/TransactionOverview";
import AIReasoning from "./drawer/AIReasoning";
import ConfidenceMeter from "./drawer/ConfidenceMeter";
import FeatureContribution from "./drawer/FeatureContribution";
import DecisionTimeline from "./drawer/DecisionTimeline";
import AIRecommendation from "./drawer/AIRecommendation";
import OpenReportCard from "./drawer/OpenReportCard";


export default function TransactionDrawer({
    open,
    onClose,
    transaction,
}) {

    if (!transaction) return null;

    const featureImportance = [
        {
            name: "Amount",
            value: 42,
        },
        {
            name: "V14",
            value: 31,
        },
        {
            name: "V10",
            value: 24,
        },
        {
            name: "Reconstruction Error",
            value: 19,
        },
        {
            name: "Time",
            value: 11,
        },
    ];
    
    return (
        <>
            {/* Dark Background */}
            <div
                className={`
                    fixed inset-0 z-40 bg-black/40 backdrop-blur-sm
                    transition-all duration-300

                    ${
                        open
                            ? "opacity-100 visible"
                            : "opacity-0 invisible"
                    }
                `}
                onClick={onClose}
            />

            {/* Drawer */}
            <div
                className={`
                    fixed top-0 right-0 z-50
                    h-screen
                    w-full
                    max-w-xl

                    bg-[#0F172A]
                    border-l
                    border-slate-700

                    shadow-2xl

                    transition-transform
                    duration-500

                    ${
                        open
                            ? "translate-x-0"
                            : "translate-x-full"
                    }
                `}
            >
                <div className="flex items-center justify-between border-b border-slate-700 p-6">

                    <div>

                        <h2 className="text-2xl font-bold text-white">
                            Transaction Details
                        </h2>

                        <p className="mt-1 text-sm text-slate-400">
                            Explainable AI Investigation
                        </p>

                    </div>

                    <button
                        onClick={onClose}
                        className="
                            rounded-lg
                            p-2
                            text-slate-400
                            transition
                            hover:bg-slate-800
                            hover:text-white
                        "
                    >
                        ✕
                    </button>

                </div>

                <div
                    className="
                        h-[calc(100vh-96px)]
                        overflow-y-auto
                        space-y-6
                        p-6
                    "
                >

                    {/* Transaction Overview */}

                    <TransactionOverview
                        transaction={transaction}
                    />

                    <AIReasoning
                    />

                    <ConfidenceMeter
                        transaction={transaction}
                    />

                    <FeatureContribution
                        featureImportance={featureImportance}
                    />

                    <DecisionTimeline />

                    <OpenReportCard />

                    {/* <AIRecommendation
                        transaction={transaction}
                    /> */}

                </div>

            </div>
        </>
    );
}