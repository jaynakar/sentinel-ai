/**
 * api.js — Sentinel AI API client.
 *
 * Uses relative URLs so requests flow through the Vite dev/preview proxy
 * (/api → FastAPI backend). This keeps the browser on a single origin in both
 * local development and the Arena preview environment.
 */

const BASE = "";

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body && body.detail) {
        detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
      }
    } catch {
      /* keep default */
    }
    const error = new Error(detail);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  // Status
  status: () => request("/api/status"),

  // Dataset
  uploadDataset: (file) => {
    const form = new FormData();
    form.append("file", file);
    return fetch(`${BASE}/api/datasets/upload`, {
      method: "POST",
      body: form,
    }).then(async (r) => {
      if (!r.ok) {
        const b = await r.json().catch(() => ({}));
        throw new Error(b.detail || "Upload failed");
      }
      return r.json();
    });
  },
  getDataset: () => request("/api/dataset"),
  getProcessedDataset: () => request("/api/dataset/processed"),
  processedDownloadUrl: () => `${BASE}/api/dataset/processed/download`,

  // Training
  train: (file = null) => {
    if (file) {
      const form = new FormData();
      form.append("file", file);
      return fetch(`${BASE}/api/train`, { method: "POST", body: form }).then(
        async (r) => {
          if (!r.ok) {
            const b = await r.json().catch(() => ({}));
            throw new Error(b.detail || "Training start failed");
          }
          return r.json();
        }
      );
    }
    return request("/api/train", { method: "POST" });
  },
  getJob: (id) => request(`/api/jobs/${id}`),
  getJobResult: (id) => request(`/api/jobs/${id}/result`),
  listJobs: () => request("/api/jobs"),

  // Metrics / explainability
  metrics: () => request("/api/metrics"),
  featureImportance: () => request("/api/explain/importance"),
  explain: (features) =>
    request("/api/explain", {
      method: "POST",
      body: JSON.stringify({ features }),
    }),

  // Original research model
  researchEvaluation: () => request("/api/research/evaluation"),
  researchEvaluate: () => request("/api/research/evaluate", { method: "POST" }),

  // Prediction
  predict: (features) =>
    request("/api/predict", {
      method: "POST",
      body: JSON.stringify({ features }),
    }),
  predictCsv: (file) => {
    const form = new FormData();
    form.append("file", file);
    return fetch(`${BASE}/api/predict-csv`, { method: "POST", body: form }).then(
      async (r) => {
        if (!r.ok) {
          const b = await r.json().catch(() => ({}));
          throw new Error(b.detail || "Prediction failed");
        }
        return r.json();
      }
    );
  },

  // Reports / history
  reportsUrl: () => `${BASE}/api/reports/latest`,
  history: () => request("/api/history"),
};

export default api;
