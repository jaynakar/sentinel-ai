export default function ConfidenceMeter({ transaction }) {

    return (
        <div>

            <div className="mb-2 flex justify-between">

                <span className="text-sm font-medium text-slate-300">
                        AI Confidence
                </span>

                <span className="text-sm font-bold text-cyan-300">                        
                    {transaction.confidence}%
                </span>

                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-800">

                    <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-sky-400 to-blue-500 transition-all duration-1000"
                        style={{
                            width: `${transaction.confidence}%`,
                        }}
                    />

                </div>            
                    
        </div>
    );
}