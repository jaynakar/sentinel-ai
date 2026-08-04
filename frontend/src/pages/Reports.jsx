import Layout from "../components/common/Layout";
import ReportHeader from "../components/reports/ReportHeader";
import ExecutiveSummary from "../components/reports/ExecutiveSummary";
import InvestigationSummary from "../components/reports/InvestigationSummary";
import InvestigationTimeline from "../components/reports/InvestigationTimeline";
import AIEvidence from "../components/reports/AIEvidence";
import ExplainableAI from "../components/reports/ExplainableAI";
import RiskAssessment from "../components/reports/RiskAssessment";
import Recommendations from "../components/reports/Recommendations";

export default function Reports() {

    return (

        <Layout>

            <div className="space-y-8 p-8">


                <ReportHeader />

                <InvestigationSummary />

                <InvestigationTimeline />

                <AIEvidence />

                <ExplainableAI />

                <RiskAssessment />

                <Recommendations />

            </div>

        </Layout>

    );

}