import { useNavigate } from "react-router-dom";

export default function OpenReportCard() {

    const navigate = useNavigate();

    return (

        <div
            className="
                group
                rounded-2xl
                border
                border-cyan-500/20
                bg-gradient-to-r
                from-cyan-500/5
                to-blue-500/5
                p-6

                transition-all
                duration-300

                hover:border-cyan-400
                hover:shadow-xl
                hover:shadow-cyan-500/20
            "
        >

            <div className="flex items-start justify-between">

                <div>

                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">

                        Investigation Complete

                    </p>

                    <h3 className="mt-2 text-xl font-bold text-white">

                        Open Full Investigation Report

                    </h3>

                    <p className="mt-3 max-w-sm leading-7 text-slate-400">

                        View analyst recommendations, complete evidence,
                        explainable AI results, SHAP analysis,
                        export options and investigation history.

                    </p>

                </div>

                <div
                    className="
                        flex
                        h-14
                        w-14
                        items-center
                        justify-center
                        rounded-2xl
                        bg-cyan-500/10
                        text-3xl

                        transition-all
                        duration-300

                        group-hover:scale-110
                    "
                >

                    📄

                </div>

            </div>

            <button

                onClick={() => navigate("/reports")}

                className="
                    mt-8
                    w-full
                    rounded-xl
                    bg-gradient-to-r
                    from-cyan-500
                    to-blue-500
                    py-3
                    font-semibold
                    text-white
                    transition-all
                    duration-300
                    hover:scale-[1.02]
                    hover:shadow-xl
                    hover:shadow-cyan-500/40
                "

            >

                🔍 Open Full Investigation Report →

            </button>

        </div>

    );

}