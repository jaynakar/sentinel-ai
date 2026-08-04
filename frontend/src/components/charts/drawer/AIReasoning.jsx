export default function AIReasoning() {
    return (

        <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-5">

            <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500/20 text-xl">
                    🤖
                </div>

                <div>

                    <h3 className="font-semibold text-cyan-300">
                        Sentinel AI Reasoning
                    </h3>

                    <p className="text-xs text-slate-400">
                        Explainable Model Decision
                    </p>

                </div>

            </div>

            <p className="mt-5 leading-7 text-slate-300">

                This transaction was classified as

                <span className="font-semibold text-red-400">
                    {" "}Fraud{" "}
                </span>

                because the transaction amount is considerably higher than
                the customer's historical spending behaviour.

                Latent feature anomalies detected in

                <span className="font-semibold text-cyan-300">
                    {" "}V14{" "}
                </span>

                and

                <span className="font-semibold text-cyan-300">
                    V10
                </span>

                significantly increased the fraud probability.

            </p>

        </div>

    );
}