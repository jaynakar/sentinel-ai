import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "./lib/AppContext";
import Overview from "./pages/Overview";
import Dashboard from "./pages/Dashboard";
import Dataset from "./pages/Dataset";
import Training from "./pages/Training";
import Performance from "./pages/Performance";
import Investigation from "./pages/Investigation";
import Reports from "./pages/Reports";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dataset" element={<Dataset />} />
          <Route path="/training" element={<Training />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/investigation" element={<Investigation />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
