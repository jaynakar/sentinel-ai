import { motion } from "framer-motion";
import sentinelLogo from "../../assets/sentinel-logo.png";

const statusLabels = {
  idle: "Sentinel AI idle",
  transactions: "Sentinel AI transactions processed",
  fraud: "Sentinel AI fraud alerts",
  processing: "Sentinel AI processing",
  success: "Sentinel AI success",
  warning: "Sentinel AI warning",
  confidence: "Sentinel AI confidence",
};

const iconMotion = {
  idle: {
    scale: 1,
    y: [-1, 1, -1],
    transition: {
      scale: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
      y: { duration: 5.8, repeat: Infinity, ease: [0.45, 0, 0.55, 1] },
    },
  },
  transactions: {
    scale: 1,
    y: [-1, 1, -1],
    transition: {
      scale: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
      y: { duration: 6.2, repeat: Infinity, ease: [0.45, 0, 0.55, 1] },
    },
  },
  fraud: {
    scale: 1,
    y: [-1, 1, -1],
    transition: {
      scale: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
      y: { duration: 6.4, repeat: Infinity, ease: [0.45, 0, 0.55, 1] },
    },
  },
  processing: {
    scale: 1.01,
    y: [-0.75, 0.75, -0.75],
    transition: {
      scale: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
      y: { duration: 5.6, repeat: Infinity, ease: [0.45, 0, 0.55, 1] },
    },
  },
  success: {
    scale: [1, 1.025, 1],
    y: [-1, 1, -1],
    transition: {
      scale: { duration: 0.78, ease: [0.22, 1, 0.36, 1] },
      y: { duration: 6.4, delay: 0.78, repeat: Infinity, ease: [0.45, 0, 0.55, 1] },
    },
  },
  warning: {
    scale: 1,
    y: [-1, 1, -1],
    transition: {
      scale: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
      y: { duration: 6.8, repeat: Infinity, ease: [0.45, 0, 0.55, 1] },
    },
  },
  confidence: {
    scale: 1,
    y: [-1, 1, -1],
    transition: {
      scale: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
      y: { duration: 6.6, repeat: Infinity, ease: [0.45, 0, 0.55, 1] },
    },
  },
};

export default function StatusIcon({
  state = "idle",
  value,
  className = "",
  ariaLabel,
}) {
  const numericValue = Number(value);
  const hasNumericValue = Number.isFinite(numericValue);
  const normalizedState = statusLabels[state] ? state : "idle";
  const motionState =
    normalizedState === "fraud" && hasNumericValue && numericValue <= 0
      ? "idle"
      : normalizedState;
  const isElevatedFraud =
    normalizedState === "fraud" && hasNumericValue && numericValue >= 10;

  return (
    <motion.div
      className={[
        "status-icon",
        `status-icon--${motionState}`,
        isElevatedFraud ? "status-icon--elevated" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      data-state={motionState}
      data-source-state={normalizedState}
      data-value={hasNumericValue ? numericValue : undefined}
      aria-label={ariaLabel ?? statusLabels[motionState]}
      role="img"
      initial={false}
      animate={motionState}
      variants={iconMotion}
    >
      <span className="status-icon__aura" aria-hidden="true" />
      <span className="status-icon__ring" aria-hidden="true" />
      <span className="status-icon__orbital" aria-hidden="true" />
      <span className="status-icon__sweep" aria-hidden="true" />

      <span className="status-icon__logo-shell">
        <img src={sentinelLogo} alt="" className="status-icon__logo" />
      </span>
    </motion.div>
  );
}
