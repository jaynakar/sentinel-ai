import {
    ShieldAlert,
    CircleHelp,
    ShieldCheck,
    AlertTriangle,
    Brain,
    Inbox,
    ScanSearch,
    Activity,
    Cpu,
    BadgeCheck,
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

                icon: "text-red-400",

                evidenceBadge:
                    "bg-red-500/15 text-red-400 border border-red-500/30",

                evidenceIcon:
                    "border-red-500/30 shadow-red-500/20",

                riskBorder: "border-red-500/20",
                riskBackground: "from-red-500/10",
                riskLabel: "text-red-400",
                riskText: "text-red-400",
                riskBadgeBorder: "border-red-500/30",
                riskBadgeBackground: "bg-red-500/15",
                riskBadgeText: "text-red-300",
                riskBar: "bg-gradient-to-r from-red-600 via-red-500 to-orange-400",
                riskCardBorder: "border-red-500/20",
                riskCardBackground: "bg-gradient-to-b from-red-500/10 to-transparent",

                actionCardBorder: "border-red-500/20",
                actionCardBackground: "bg-gradient-to-br from-red-950/30 to-slate-950",
                actionCardHover: "hover:border-red-500/40",

                actionText: "text-red-400",

                actionButton: "bg-red-500",
                actionButtonHover: "hover:bg-red-400 hover:shadow-lg hover:shadow-red-500/30",

            },

            icon: ShieldAlert,

        },

        summary: {

            narrative:
                "Sentinel AI identified multiple high-risk behavioural indicators associated with this transaction. The combination of anomalous transaction characteristics, elevated reconstruction error, and supervised model signals resulted in a high-confidence fraud classification.",

            findings: [
                {
                    title: "High Risk Behaviour",
                    description:
                        "Transaction amount exceeded expected customer spending behaviour and triggered anomaly detection.",
                    icon: AlertTriangle,
                },
                {
                    title: "Explainable AI",
                    description:
                        "Latent feature anomalies and reconstruction error strongly influenced the model decision.",
                    icon: Brain,
                },
                {
                    title: "Recommended Action",
                    description:
                        "Immediately block the transaction and initiate manual fraud verification.",
                    icon: ShieldAlert,
                },
            ],

            timelineDescription:
                "Complete execution flow of Sentinel AI from transaction ingestion to final fraud confirmation.",

        },

        risk: {

            probability: 99.8,

            label: "Critical Risk",

            description:
                "Very high probability of fraudulent behaviour detected.",

            metrics: [
                {
                    title: "Fraud Probability",
                    value: "99.8%",
                    subtitle: "Extremely High",
                },
                {
                    title: "Transaction Exposure",
                    value: "$2,145.60",
                    subtitle: "Financial Exposure",
                },
                {
                    title: "Confidence",
                    value: "Very High",
                    subtitle: "Explainable AI",
                },
                {
                    title: "Response",
                    value: "Immediate",
                    subtitle: "Manual Review",
                },
            ],

        },

        timeline: [
            {
                icon: Inbox,
                title: "Transaction Received",
                time: "02:14:01",
            },
            {
                icon: ScanSearch,
                title: "Feature Scaling",
                time: "11 ms",
            },
            {
                icon: Brain,
                title: "Autoencoder Analysis",
                time: "48 ms",
            },
            {
                icon: Activity,
                title: "Reconstruction Error",
                time: "0.4721",
            },
            {
                icon: Cpu,
                title: "Hybrid Features",
                time: "31 Features",
            },
            {
                icon: ShieldAlert,
                title: "XGBoost Prediction",
                time: "99.8%",
            },
            {
                icon: BadgeCheck,
                title: "Fraud Confirmed",
                time: "Critical",
            },
        ],

        evidence: [
            {
                icon: "Activity",
                category: "AUTOENCODER SIGNAL",
                title: "Reconstruction Error",
                description:
                    "Elevated reconstruction error indicates deviation from patterns learned from legitimate activity.",
                confidence: "HIGH",
                evidenceLabel: "Primary Evidence",
            },

            {
                icon: "BarChart3",
                category: "MODEL CONTRIBUTION",
                title: "Feature Contribution",
                description:
                    "Anonymized PCA features contributed to the XGBoost classification without assigning unsupported real-world meanings.",
                confidence: "HIGH",
                evidenceLabel: "Primary Evidence",
            },

            {
                icon: "DollarSign",
                category: "TRANSACTION INPUT",
                title: "Transaction Amount",
                description:
                    "Transaction amount was included directly in the hybrid feature representation.",
                confidence: "HIGH",
                evidenceLabel: "Primary Evidence",
            },

            {
                icon: "Layers3",
                category: "HYBRID REPRESENTATION",
                title: "31-Feature Hybrid Vector",
                description:
                    "Time, V1–V28, Amount and Reconstruction Error formed the final 31-feature representation.",
                confidence: "HIGH",
                evidenceLabel: "Primary Evidence",
            },
        ],

        explainability: {

            description:
                "Sentinel AI combined Autoencoder reconstruction behaviour with supervised feature signals to explain the final fraud classification.",

            features: [
                {
                    feature: "Reconstruction Error",
                    importance: 82,
                },
                {
                    feature: "Transaction Amount",
                    importance: 76,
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
            ],

        },

        recommendations: {
            title: "Block Transaction",
            description:
                "Immediately prevent authorization of this transaction and initiate manual fraud verification.",
            priority: "Critical",
            status: "Pending",
            eta: "Immediate",
            button: "Execute Action",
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

                icon: "text-amber-400",

                evidenceBadge:
                    "bg-amber-500/15 text-amber-300 border border-amber-500/30",

                evidenceIcon:
                    "border-amber-500/30 shadow-amber-500/20",

                riskBorder: "border-amber-500/20",
                riskBackground: "from-amber-500/10",
                riskLabel: "text-amber-400",
                riskText: "text-amber-400",
                riskBadgeBorder: "border-amber-500/30",
                riskBadgeBackground: "bg-amber-500/15",
                riskBadgeText: "text-amber-300",
                riskBar: "bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-400",
                riskCardBorder: "border-amber-500/20",
                riskCardBackground: "bg-gradient-to-b from-amber-500/10 to-transparent",

                actionCardBorder: "border-amber-500/20",
                actionCardBackground: "bg-gradient-to-br from-amber-950/30 to-slate-950",
                actionCardHover: "hover:border-amber-500/40",

                actionText: "text-amber-400",

                actionButton: "bg-amber-500",
                actionButtonHover: "hover:bg-amber-400 hover:shadow-lg hover:shadow-amber-500/30",

            },

            icon: CircleHelp,

        },

        summary: {

            narrative:
                "The transaction exhibited several unusual behavioural patterns. Although suspicious indicators were detected, the evidence is insufficient for automatic blocking and requires analyst verification.",

            findings: [
                {
                    title: "Unusual Behaviour",
                    description:
                        "Several transaction characteristics differ from the customer's usual behavioural pattern.",
                    icon: CircleHelp,
                },
                {
                    title: "Mixed AI Signals",
                    description:
                        "The model identified anomalous indicators, but the available evidence does not strongly support automatic blocking.",
                    icon: Brain,
                },
                {
                    title: "Analyst Verification",
                    description:
                        "Additional verification is recommended before approving or declining the transaction.",
                    icon: CircleHelp,
                },
            ],

            timelineDescription:
                "Complete execution flow of Sentinel AI from transaction ingestion to final analyst review.",

        },

        risk: {

            probability: 62.4,

            label: "Moderate Risk",

            description:
                "Moderate fraud probability detected. The available evidence requires further analyst verification.",

            metrics: [
                {
                    title: "Fraud Probability",
                    value: "62.4%",
                    subtitle: "Moderate",
                },
                {
                    title: "Transaction Exposure",
                    value: "$2,145.60",
                    subtitle: "Financial Exposure",
                },
                {
                    title: "Confidence",
                    value: "Moderate",
                    subtitle: "Mixed AI Signals",
                },
                {
                    title: "Response",
                    value: "Review",
                    subtitle: "Analyst Verification",
                },
            ],

        },

        timeline: [
            {
                icon: Inbox,
                title: "Transaction Received",
                time: "02:14:01",
            },
            {
                icon: ScanSearch,
                title: "Feature Scaling",
                time: "11 ms",
            },
            {
                icon: Brain,
                title: "Autoencoder Analysis",
                time: "48 ms",
            },
            {
                icon: Activity,
                title: "Reconstruction Error",
                time: "0.1834",
            },
            {
                icon: Cpu,
                title: "Hybrid Features",
                time: "31 Features",
            },
            {
                icon: ShieldAlert,
                title: "XGBoost Prediction",
                time: "62.4%",
            },
            {
                icon: CircleHelp,
                title: "Manual Review Required",
                time: "Pending",
            },
        ],

        evidence: [
            {
                icon: "Activity",
                category: "AUTOENCODER SIGNAL",
                title: "Reconstruction Error",
                description:
                    "The reconstruction error indicates an unusual feature pattern, but the signal is not sufficient on its own to justify automatic blocking.",
                confidence: "MEDIUM",
            },

            {
                icon: "BarChart3",
                category: "MODEL CONTRIBUTION",
                title: "Mixed Feature Signals",
                description:
                    "The PCA-transformed feature representation produced mixed signals in the supervised classifier, supporting further analyst verification.",
                confidence: "MEDIUM",
            },

            {
                icon: "DollarSign",
                category: "TRANSACTION INPUT",
                title: "Transaction Amount",
                description:
                    "The transaction amount was included in the hybrid feature representation and contributed to the overall classification assessment.",
                confidence: "MEDIUM",
            },

            {
                icon: "Layers3",
                category: "HYBRID REPRESENTATION",
                title: "31-Feature Hybrid Vector",
                description:
                    "Time, V1–V28, Amount and Reconstruction Error were combined into the 31-dimensional representation evaluated by XGBoost.",
                confidence: "HIGH",
            },
        ],

        explainability: {

            description:
                "Sentinel AI detected mixed signals across the Autoencoder reconstruction behaviour and supervised feature representation. The available evidence supports further analyst verification rather than automatic blocking.",

            features: [
                {
                    feature: "31-Feature Hybrid Vector",
                    importance: 72,
                },
                {
                    feature: "Reconstruction Error",
                    importance: 61,
                },
                {
                    feature: "Transaction Amount",
                    importance: 54,
                },
                {
                    feature: "V14",
                    importance: 48,
                },
                {
                    feature: "V10",
                    importance: 41,
                },
            ],

        },

        recommendations: {
            title: "Manual Investigation",
            description:
                "Assign the transaction to a fraud analyst for detailed review and verification.",
            priority: "High",
            status: "Required",
            eta: "30 min",
            button: "Open Case",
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

                icon: "text-emerald-400",

                evidenceBadge:
                    "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",

                evidenceIcon:
                    "border-emerald-500/30 shadow-emerald-500/20",

                riskBorder: "border-emerald-500/20",
                riskBackground: "from-emerald-500/10",
                riskLabel: "text-emerald-400",
                riskText: "text-emerald-400",
                riskBadgeBorder: "border-emerald-500/30",
                riskBadgeBackground: "bg-emerald-500/15",
                riskBadgeText: "text-emerald-300",
                riskBar: "bg-gradient-to-r from-emerald-600 via-emerald-500 to-green-400",
                riskCardBorder: "border-emerald-500/20",
                riskCardBackground: "bg-gradient-to-b from-emerald-500/10 to-transparent",

                actionCardBorder: "border-emerald-500/20",
                actionCardBackground: "bg-gradient-to-br from-emerald-950/30 to-slate-950",
                actionCardHover: "hover:border-emerald-500/40",

                actionText: "text-emerald-400",

                actionButton: "bg-emerald-500",
                actionButtonHover: "hover:bg-emerald-400 hover:shadow-lg hover:shadow-emerald-500/30",

            },

            icon: ShieldCheck,

        },

        summary: {

            narrative:
                "Behavioural analysis and anomaly detection found no significant indicators of fraud. The transaction is consistent with the customer's historical activity and is considered safe.",

            findings: [
                {
                    title: "Normal Behaviour",
                    description:
                        "The transaction is consistent with the customer's expected spending and behavioural patterns.",
                    icon: ShieldCheck,
                },
                {
                    title: "Low Anomaly Signal",
                    description:
                        "The Autoencoder detected no significant reconstruction anomaly associated with the transaction.",
                    icon: Brain,
                },
                {
                    title: "Transaction Approved",
                    description:
                        "No significant fraud indicators were identified and no further action is required.",
                    icon: ShieldCheck,
                },
            ],

            timelineDescription:
                "Complete execution flow of Sentinel AI from transaction ingestion to final transaction approval.",

        },

        risk: {

            probability: 4.2,

            label: "Low Risk",

            description:
                "Low probability of fraudulent behaviour detected. The transaction remains consistent with legitimate activity.",

            metrics: [
                {
                    title: "Fraud Probability",
                    value: "4.2%",
                    subtitle: "Low",
                },
                {
                    title: "Transaction Exposure",
                    value: "$2,145.60",
                    subtitle: "Transaction Amount",
                },
                {
                    title: "Confidence",
                    value: "High",
                    subtitle: "Legitimate Pattern",
                },
                {
                    title: "Response",
                    value: "Approved",
                    subtitle: "No Action Required",
                },
            ],

        },

        timeline: [
            {
                icon: Inbox,
                title: "Transaction Received",
                time: "02:14:01",
            },
            {
                icon: ScanSearch,
                title: "Feature Scaling",
                time: "11 ms",
            },
            {
                icon: Brain,
                title: "Autoencoder Analysis",
                time: "48 ms",
            },
            {
                icon: Activity,
                title: "Reconstruction Error",
                time: "0.0218",
            },
            {
                icon: Cpu,
                title: "Hybrid Features",
                time: "31 Features",
            },
            {
                icon: ShieldCheck,
                title: "XGBoost Prediction",
                time: "4.2%",
            },
            {
                icon: BadgeCheck,
                title: "Transaction Approved",
                time: "Safe",
            },
        ],

        evidence: [
            {
                icon: "Activity",
                category: "AUTOENCODER SIGNAL",
                title: "Low Reconstruction Error",
                description:
                    "The transaction produced a low reconstruction error, indicating that its feature pattern is consistent with patterns learned from legitimate transactions.",
                confidence: "HIGH",
            },

            {
                icon: "BarChart3",
                category: "MODEL CONTRIBUTION",
                title: "Low Anomaly Contribution",
                description:
                    "The anonymized PCA-transformed features did not produce a strong anomaly signal sufficient to push the transaction above the fraud decision threshold.",
                confidence: "HIGH",
            },

            {
                icon: "DollarSign",
                category: "TRANSACTION INPUT",
                title: "Transaction Amount",
                description:
                    "The transaction amount was incorporated into the hybrid representation and did not result in a fraud-triggering classification.",
                confidence: "HIGH",
            },

            {
                icon: "Layers3",
                category: "HYBRID REPRESENTATION",
                title: "31-Feature Hybrid Vector",
                description:
                    "Time, V1–V28, Amount and Reconstruction Error were evaluated together by the hybrid XGBoost classifier.",
                confidence: "HIGH",
            },
        ],

        explainability: {

            description:
                "Sentinel AI found the transaction consistent with patterns learned from legitimate activity. Reconstruction behaviour and supervised feature signals did not provide sufficient evidence for a fraud classification.",

            features: [
                {
                    feature: "Reconstruction Error",
                    importance: 78,
                },
                {
                    feature: "31-Feature Hybrid Vector",
                    importance: 69,
                },
                {
                    feature: "Transaction Amount",
                    importance: 52,
                },
                {
                    feature: "V14",
                    importance: 37,
                },
                {
                    feature: "V10",
                    importance: 31,
                },
            ],

        },

        recommendations: {
            title: "No Action Required",
            description:
                "The transaction is consistent with legitimate activity and does not require further intervention.",
            priority: "Low",
            status: "Approved",
            eta: "Immediate",
            button: "Close Report",
        },

    },

};