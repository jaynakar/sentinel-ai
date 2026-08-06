import { mockInvestigation } from "../data/mockInvestigation";
import { investigationScenarios } from "../config/investigationScenarios";

export function useInvestigation() {

    const report = mockInvestigation;

    const scenario =
        investigationScenarios[report.decision];

    return {
        report,
        scenario,
    };
}