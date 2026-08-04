export default function TransactionOverview({ transaction }) {

    return (

        <div
            className="
                rounded-2xl
                border
                border-cyan-500/20
                bg-cyan-500/5
                p-5
            "
        >

            <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">
                Transaction
            </p>

            <h2 className="mt-2 text-4xl font-bold text-white">
                {transaction.id}
            </h2>

            <div className="mt-6 grid grid-cols-2 gap-4">

                <div>

                    <p className="text-xs uppercase tracking-wider text-slate-500">
                        Amount
                    </p>

                    <p className="mt-1 text-xl font-semibold text-white">
                        {transaction.amount}
                    </p>

                </div>

                <div>

                    <p className="text-xs uppercase tracking-wider text-slate-500">
                        Risk
                    </p>

                    <p className="mt-1 text-xl font-semibold text-red-400">
                        {transaction.risk}
                    </p>

                </div>

                <div>

                    <p className="text-xs uppercase tracking-wider text-slate-500">
                        Confidence
                    </p>

                    <p className="mt-1 text-xl font-semibold text-cyan-300">
                        {transaction.confidence}%
                    </p>

                </div>

                <div>

                    <p className="text-xs uppercase tracking-wider text-slate-500">
                        Status
                    </p>

                    <p className="mt-1 text-xl font-semibold text-emerald-400">
                        {transaction.status}
                    </p>

                </div>

            </div>

        </div>

    );

}