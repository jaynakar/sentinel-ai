export default function FeatureContribution({ featureImportance }) {
    return (
        <div className="mt-8 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-5">

                    <div className="mb-5 flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500/20">

                            🧠

                        </div>

                        <div>

                            <h3 className="font-semibold text-cyan-300">
                                Explainable AI
                            </h3>

                            <p className="text-xs text-slate-400">
                                Feature Contributions
                            </p>

                        </div>

                    </div>

                    <div className="space-y-5">

                        {featureImportance.map((feature) => (

                            <div key={feature.name}>

                                <div className="mb-2 flex justify-between">

                                    <span className="text-sm font-medium text-white">

                                        {feature.name}

                                    </span>

                                    <span className="text-sm font-semibold text-cyan-300">

                                        {feature.value}%

                                    </span>

                                </div>

                                <div className="h-2 overflow-hidden rounded-full bg-slate-800">

                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-1000"
                                        style={{
                                            width: `${feature.value}%`,
                                        }}
                                    />

                                </div>

                            </div>

                        ))}

                    </div>

                </div>
    );
}