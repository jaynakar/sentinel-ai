export default function AIRecommendation({ transaction }) {

    const recommendations = [

        "Freeze Transaction Immediately",

        "Notify Card Holder",

        "Escalate to Fraud Investigation Team",

        "Monitor Associated Account Activity",

    ];

    return (

        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">

            <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 text-xl">

                    🤖

                </div>

                <div>

                    <h3 className="font-semibold text-emerald-300">

                        Sentinel Recommendation

                    </h3>

                    <p className="text-xs text-slate-400">

                        AI Suggested Next Actions

                    </p>

                </div>

            </div>

            <div className="mt-6">

                <span className="rounded-full bg-red-500/20 px-3 py-1 text-xs font-semibold text-red-300">

                    HIGH PRIORITY

                </span>

            </div>

            <div className="mt-6 space-y-4">

                {recommendations.map((item) => (

                    <div
                        key={item}
                        className="flex items-center gap-3"
                    >

                        <div className="text-emerald-400">

                            ✔

                        </div>

                        <p className="text-slate-300">

                            {item}

                        </p>

                    </div>

                ))}

            </div>

            <div className="mt-8 rounded-xl border border-slate-700 bg-slate-900/40 p-4">

                <p className="text-xs uppercase tracking-widest text-slate-500">

                    Estimated Financial Risk

                </p>

                <p className="mt-2 text-2xl font-bold text-red-400">

                    {transaction.amount}

                </p>

            </div>

        </div>

    );

}