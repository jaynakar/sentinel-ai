import { Brain } from "lucide-react";

const features = [

    {
        feature: "Transaction Amount",
        importance: 91,
    },

    {
        feature: "Reconstruction Error",
        importance: 82,
    },

    {
        feature: "V14",
        importance: 71,
    },

    {
        feature: "V10",
        importance: 58,
    },

    {
        feature: "V12",
        importance: 43,
    },

];

export default function ExplainableAI(){

    return(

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

            <div className="border-b border-slate-800 p-8">

                <div className="flex items-center gap-4">

                    <div
                        className="
                            flex
                            h-12
                            w-12
                            items-center
                            justify-center
                            rounded-2xl
                            bg-cyan-500/10
                        "
                    >

                        <Brain
                            size={24}
                            className="text-cyan-300"
                        />

                    </div>

                    <div>

                        <p
                            className="
                                text-xs
                                uppercase
                                tracking-[0.35em]
                                text-cyan-300
                            "
                        >

                            EXPLAINABLE AI

                        </p>

                        <h2
                            className="
                                mt-1
                                text-4xl
                                font-bold
                                text-white
                            "
                        >

                            AI Decision Explanation

                        </h2>

                    </div>

                </div>

                <p
                    className="
                        mt-6
                        max-w-4xl
                        leading-8
                        text-slate-400
                    "
                >

                    Sentinel AI analysed both anomaly reconstruction behaviour and supervised feature importance. The following features contributed most significantly to the final fraud decision.

                </p>

            </div>

            <div className="p-8">

                {features.map((item)=>(

                    <div
                        key={item.feature}

                        className="mb-8"
                    >
                        <div
                            className="
                                flex
                                items-center
                                justify-between
                            "
                        >
                            <p
                                className="
                                    text-lg
                                    font-semibold
                                    text-white
                                "
                            >

                                {item.feature}

                            </p>

                            <p
                                className="
                                    font-bold
                                    text-cyan-300
                                "
                            >

                                {item.importance}%

                            </p>

                        </div>

                        <div
                            className="
                                mt-3
                                h-2
                                overflow-hidden
                                rounded-full
                                bg-slate-800
                            "
                        >

                            <div
                                style={{

                                    width: `${item.importance}%`

                                }}

                                className="
                                    h-full
                                    rounded-full

                                    bg-gradient-to-r

                                    from-cyan-400

                                    via-cyan-300

                                    to-blue-500
                                "
                            />

                        </div>

                    </div>

                ))}

            </div>

        </section>

    );

}