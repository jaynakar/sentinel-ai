export const investigation = {
  decision: "fraud", // fraud | approved | review

  transactionId: "TXN-10482",

  reportId: "SNT-260801",

  amount: 2145.60,

  currency: "USD",

  confidence: 99.8,

  generated: "01 Aug 2026 02:14 UTC",

  model: "Hybrid Autoencoder + XGBoost",

  reconstructionError: 0.4721,

  riskScore: 98,

  threshold: 0.15,
};

export const decisionConfig = {

  fraud: {
    title: "Critical Fraud",

    alertTitle: "Immediate Action Required",

    alertDescription:
      "Transaction exceeded the fraud detection threshold.",

    color: "red",

    badge: "🔴",

    glow: "shadow-red-500/30",

  },

  approved: {

    title: "Transaction Approved",

    alertTitle: "No Threat Detected",

    alertDescription:
      "The transaction matches historical customer behaviour.",

    color: "emerald",

    badge: "🟢",

    glow: "shadow-emerald-500/30",

  },

  review: {

    title: "Manual Review",

    alertTitle: "Analyst Verification Required",

    alertDescription:
      "Model confidence is inconclusive. Further verification recommended.",

    color: "amber",

    badge: "🟡",

    glow: "shadow-amber-500/30",

  },
  
};