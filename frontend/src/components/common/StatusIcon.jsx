import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import sentinelLogo from "../../assets/sentinel-logo.png";

const statusLabels = {
  idle: "Sentinel AI idle",
  processing: "Sentinel AI processing",
  success: "Sentinel AI success",
  warning: "Sentinel AI warning",
  confidence: "Sentinel AI confidence",
};

const iconMotion = {
  idle: {
    scale: 1,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
  processing: {
    scale: 1.01,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
  success: {
    scale: [1, 1.045, 1],
    transition: { duration: 1.25, ease: [0.22, 1, 0.36, 1] },
  },
  warning: {
    scale: 1,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
  confidence: {
    scale: 1,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function StatusIcon({
  state = "idle",
  className = "",
  ariaLabel,
  showSuccessMark = true,
}) {
  const normalizedState = statusLabels[state] ? state : "idle";

  return (
    <motion.div
      className={["status-icon", `status-icon--${normalizedState}`, className]
        .filter(Boolean)
        .join(" ")}
      data-state={normalizedState}
      aria-label={ariaLabel ?? statusLabels[normalizedState]}
      role="img"
      initial={false}
      animate={normalizedState}
      variants={iconMotion}
    >
      <span className="status-icon__aura" aria-hidden="true" />
      <span className="status-icon__ring" aria-hidden="true" />
      <span className="status-icon__orbital" aria-hidden="true" />
      <span className="status-icon__sweep" aria-hidden="true" />

      <span className="status-icon__logo-shell">
        <img src={sentinelLogo} alt="" className="status-icon__logo" />
      </span>

      <AnimatePresence>
        {normalizedState === "success" && showSuccessMark && (
          <motion.span
            className="status-icon__check"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <Check size={15} strokeWidth={2.5} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
