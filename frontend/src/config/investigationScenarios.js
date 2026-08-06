import {
    ShieldAlert,
    ShieldCheck,
    CircleHelp,
    ShieldQuestion,
} from "lucide-react";

export const investigationScenarios = {

    fraud: {

        hero: {

            reportTitle:
                "Fraud Investigation Report",

            statusTitle:
                "Critical Fraud",

            subtitle:
                "High-confidence fraudulent transaction detected.",

        },

        alert: {
            
            title: "CRITICAL FRAUD",
            
            heading: "Immediate Action Required",
            
            description: "Transaction exceeded the fraud detection threshold."
        
        },

        appearance: {

            colors: {

                border: "border-red-500/30",

                background: "bg-red-500/10",

                title: "text-red-400",

                glow: "shadow-red-500/20",

            },

            icon: ShieldAlert,

        },

        summary: {

            narrative:
                "Sentinel AI analysed the transaction using the Hybrid Autoencoder + XGBoost framework. Multiple behavioural anomalies and reconstruction error indicate a high probability of fraudulent activity requiring immediate action."

        },

    },

    review: {

        hero: {

            reportTitle:
                "Fraud Investigation Report",

            statusTitle:
                "Manual Review Required",

            subtitle:
                "Further verification recommended.",

        },

        alert: {

            title: "MANUAL REVIEW REQUIRED",
            
            heading: "Analyst Verification Required",
            
            description: "Transaction requires additional verification before approval."
        
        },

        appearance: {

            colors: {
                
                border: "border-amber-500/30",

                background: "bg-amber-500/10",

                title: "text-amber-400",

                glow: "shadow-amber-500/20",
            
            },

            icon: CircleHelp,

        },

        summary: {

            narrative:
                "The transaction exhibited several unusual behavioural patterns. Although suspicious indicators were detected, the evidence is insufficient for automatic blocking and requires analyst verification."

        },

    },

    legitimate: {

        hero: {

            reportTitle:
                "Fraud Investigation Report",

            statusTitle:
                "Legitimate Transaction",

            subtitle:
                "Transaction verified as safe.",

        },

        alert: {
            
            title: "LEGITIMATE TRANSACTION",
            
            heading: "No Action Required",
            
            description: "No suspicious behaviour detected during analysis."
        
        },

        appearance: {

            colors: {
            
                border: "border-emerald-500/30",

                background: "bg-emerald-500/10",

                title: "text-emerald-400",

                glow: "shadow-emerald-500/20",

            },

            icon: ShieldCheck,

        },

        summary: {

            narrative:
                "Behavioural analysis and anomaly detection found no significant indicators of fraud. The transaction is consistent with the customer's historical activity and is considered safe."

        },
    },

};