import { useState } from "react";
import ChartCard from "../charts/ChartCard";
import TransactionDrawer from "../charts/TransactionDrawer";

const transactions = [
    {
        id: "TXN-10482",
        amount: "$2,145.60",
        risk: "Critical",
        confidence: 99.8,
        status: "Fraud",
    },
    {
        id: "TXN-10483",
        amount: "$875.20",
        risk: "High",
        confidence: 97.4,
        status: "Fraud",
    },
    {
        id: "TXN-10484",
        amount: "$128.50",
        risk: "Medium",
        confidence: 82.3,
        status: "Review",
    },
    {
        id: "TXN-10485",
        amount: "$42.10",
        risk: "Low",
        confidence: 96.5,
        status: "Safe",
    },
    {
        id: "TXN-10486",
        amount: "$15.90",
        risk: "Low",
        confidence: 99.1,
        status: "Safe",
    },
];

const getConfidenceColor = (confidence) => {
    if (confidence >= 98)
        return "text-emerald-400";

    if (confidence >= 90)
        return "text-cyan-300";

    if (confidence >= 80)
        return "text-amber-300";

    return "text-red-400";
};

export default function TransactionTable() {

    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);

    // Search + filter state
    const [searchTerm, setSearchTerm] = useState("");
    const [activeRisk, setActiveRisk] = useState("All");

    // Filter transactions
    const filteredTransactions = transactions.filter((transaction) => {

        const matchesSearch = transaction.id
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesRisk =
            activeRisk === "All" ||
            transaction.risk === activeRisk;

        return matchesSearch && matchesRisk;
    });

    return (
        <ChartCard
            title="Transaction Intelligence"
            description="Review AI analysed transactions"
        >

            {/* Search + Filters */}

            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                {/* Search */}

                <div className="relative w-full md:w-96">

                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search transaction ID..."
                        className="
                            w-full
                            rounded-xl
                            border
                            border-slate-700
                            bg-slate-900/60
                            py-3
                            pl-11
                            pr-4
                            text-sm
                            text-white
                            placeholder:text-slate-500
                            outline-none
                            transition-all
                            duration-300
                            focus:border-cyan-500
                            focus:ring-2
                            focus:ring-cyan-500/20
                        "
                    />

                    <span
                        className="
                            absolute
                            left-4
                            top-1/2
                            -translate-y-1/2
                            text-slate-500
                        "
                    >
                        🔍
                    </span>

                </div>

                {/* Risk Filters */}

                <div className="flex flex-wrap gap-2">

                    {["All", "Critical", "High", "Medium", "Low"].map((risk) => (

                        <button
                            key={risk}
                            onClick={() => setActiveRisk(risk)}
                            className={`
                                rounded-full
                                border
                                px-4
                                py-2
                                text-xs
                                font-semibold
                                transition-all
                                duration-300

                                ${activeRisk === risk
                                    ? "border-cyan-500 bg-cyan-500/15 text-cyan-300 shadow-lg shadow-cyan-500/10"
                                    : "border-slate-700 bg-slate-900/50 text-slate-300 hover:border-cyan-500 hover:bg-cyan-500/10 hover:text-cyan-300"
                                }
                            `}
                        >
                            {risk}
                        </button>

                    ))}

                </div>

            </div>


            {/* Transaction Table */}

            <div className="overflow-hidden rounded-xl border border-slate-800">

                <table className="w-full">

                    <thead>

                        <tr className="border-b border-slate-800 bg-slate-900/60">

                            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Transaction
                            </th>

                            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Amount
                            </th>

                            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Risk
                            </th>

                            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Confidence
                            </th>

                            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Status
                            </th>

                            <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Action
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {filteredTransactions.length > 0 ? (

                            filteredTransactions.map((transaction) => (

                                <tr
                                    key={transaction.id}
                                    className={`
                                        cursor-pointer
                                        border-b
                                        border-slate-800
                                        transition-all
                                        duration-300
                                        hover:bg-cyan-500/5
                                        hover:shadow-lg
                                        hover:shadow-cyan-500/5
                                        hover:scale-[1.003]

                                        ${transaction.risk === "Critical"
                                            ? "border-l-4 border-red-500"
                                            : ""
                                        }
                                    `}
                                >

                                    {/* Transaction */}

                                    <td className="px-6 py-4 font-medium text-white">
                                        {transaction.id}
                                    </td>


                                    {/* Amount */}

                                    <td className="px-6 py-4 text-slate-300">
                                        {transaction.amount}
                                    </td>


                                    {/* Risk */}

                                    <td className="px-6 py-4">

                                        <span
                                            className={`
                                                rounded-full
                                                px-4
                                                py-1.5
                                                text-[11px]
                                                font-semibold

                                                ${transaction.risk === "Critical"
                                                    ? "bg-red-500/15 text-red-400"
                                                    : transaction.risk === "High"
                                                        ? "bg-orange-500/15 text-orange-400"
                                                        : transaction.risk === "Medium"
                                                            ? "bg-amber-500/15 text-amber-400"
                                                            : "bg-blue-500/15 text-blue-400"
                                                }
                                            `}
                                        >
                                            {transaction.risk}
                                        </span>

                                    </td>


                                    {/* Confidence */}

                                    <td className="px-6 py-4">

                                        <div className="flex items-center gap-3">

                                            <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-800">

                                                <div
                                                    className="
                                                        h-full
                                                        rounded-full
                                                        bg-gradient-to-r
                                                        from-cyan-500
                                                        to-blue-500
                                                        transition-all
                                                        duration-1000
                                                    "
                                                    style={{
                                                        width: `${transaction.confidence}%`,
                                                    }}
                                                />

                                            </div>

                                            <span
                                                className={`text-sm font-semibold ${getConfidenceColor(
                                                    transaction.confidence
                                                )}`}
                                            >
                                                {transaction.confidence}%
                                            </span>

                                        </div>

                                    </td>


                                    {/* Status */}

                                    <td className="px-6 py-4">

                                        <span
                                            className={`
                                                rounded-full
                                                px-3
                                                py-1
                                                text-xs
                                                font-semibold

                                                ${transaction.status === "Fraud"
                                                    ? "bg-red-500/15 text-red-400"
                                                    : transaction.status === "Review"
                                                        ? "bg-amber-500/15 text-amber-400"
                                                        : "bg-emerald-500/15 text-emerald-400"
                                                }
                                            `}
                                        >
                                            {transaction.status}
                                        </span>

                                    </td>


                                    {/* Action */}

                                    <td className="px-6 py-4 text-right">

                                        <button
                                            onClick={() => {
                                                setSelectedTransaction(transaction);
                                                setDrawerOpen(true);
                                            }}
                                            className="
                                                rounded-lg
                                                border
                                                border-cyan-500/30
                                                bg-cyan-500/10
                                                px-4
                                                py-2
                                                text-sm
                                                font-semibold
                                                text-cyan-300
                                                transition-all
                                                duration-300
                                                hover:bg-cyan-500/20
                                                hover:border-cyan-400
                                                hover:shadow-lg
                                                hover:shadow-cyan-500/30
                                            "
                                        >
                                            View →
                                        </button>

                                    </td>

                                </tr>

                            ))

                        ) : (

                            <tr>

                                <td
                                    colSpan="6"
                                    className="px-6 py-12 text-center"
                                >
                                    <p className="text-sm font-medium text-slate-400">
                                        No transactions found
                                    </p>

                                    <p className="mt-1 text-xs text-slate-600">
                                        Try another transaction ID or risk category.
                                    </p>
                                </td>

                            </tr>

                        )}

                    </tbody>

                </table>

            </div>


            {/* Transaction Details Drawer */}

            <TransactionDrawer
                open={drawerOpen}
                transaction={selectedTransaction}
                onClose={() => setDrawerOpen(false)}
            />

        </ChartCard>
    );
}