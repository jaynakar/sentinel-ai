import { useEffect, useState, useCallback } from "react";
import api from "./api";
import { AppContext } from "./context";

export function AppProvider({ children }) {
  const [status, setStatus] = useState(null);
  const [dataset, setDataset] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeJob, setActiveJob] = useState(null);

  const refreshStatus = useCallback(async () => {
    try {
      const s = await api.status();
      setStatus(s);
      return s;
    } catch {
      setStatus({ status: "offline", trained: false });
      return null;
    }
  }, []);

  const refreshDataset = useCallback(async () => {
    try {
      const d = await api.getDataset();
      setDataset(d);
      return d;
    } catch {
      setDataset(null);
      return null;
    }
  }, []);

  const refreshMetrics = useCallback(async () => {
    try {
      const m = await api.metrics();
      setMetrics(m);
      return m;
    } catch {
      setMetrics(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await Promise.all([refreshStatus(), refreshDataset(), refreshMetrics()]);
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshStatus, refreshDataset, refreshMetrics]);

  const value = {
    status,
    dataset,
    metrics,
    loading,
    activeJob,
    setActiveJob,
    refreshStatus,
    refreshDataset,
    refreshMetrics,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
