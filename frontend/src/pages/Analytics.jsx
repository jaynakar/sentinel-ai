import Layout from "../components/common/Layout";
import { Activity } from "lucide-react";
import FraudDistributionChart from "../components/charts/FraudDistributionChart";
import RiskDistributionChart from "../components/charts/RiskDistributionChart";
import RiskFactorsCard from "../components/charts/RiskFactorsCard";
import TransactionTable from "../components/transactions/TransactionTable";

export default function Analytics() {

    const transactionsProcessed = 1247;
    const fraudAlerts = 18;

    return (

        <Layout>

            <div className="space-y-8 p-8">

                {/* Analytics Header */}

                <header className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 px-8 py-6">

                    <div>

                        <h1 className="text-3xl font-bold text-white">
                            Fraud Analytics
                        </h1>

                        <p className="mt-1 text-slate-400">
                            Powered by Sentinel AI
                        </p>

                    </div>


                    <div className="flex items-center gap-6">

                        <div className="text-right">

                            <p className="text-xs uppercase tracking-wide text-slate-500">
                                Last Analysis
                            </p>

                            <p className="text-white font-semibold">
                                Recent
                            </p>

                        </div>


                        <div className="flex items-center gap-2 rounded-full bg-green-500/10 px-4 py-2">

                            <Activity size={16} className="text-green-400" />

                            <span className="text-sm font-semibold text-green-300">
                                System Online
                            </span>

                        </div>

                    </div>

                </header>


                {/* Fraud Overview + Risk Distribution */}

                <div className="grid gap-6 lg:grid-cols-2">

                    <FraudDistributionChart
                        totalTransactions={transactionsProcessed}
                        fraudAlerts={fraudAlerts}
                    />

                    <RiskDistributionChart />

                </div>

                {/* Top Risk Factors */}

                <RiskFactorsCard />

                <TransactionTable />

            </div>

        </Layout>

    );

}