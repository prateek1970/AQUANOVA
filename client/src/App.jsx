import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { checkApiHealth } from './services/api.js';
import { useTheme } from './hooks/useTheme.js';
import {
  calculateHarvestingPotential,
  calculateStorageDemand,
} from './utils/rwhCalculations.js';
import Navbar from './components/Navbar.jsx';
import LandingPage from './pages/LandingPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import CalculatorPage from './pages/CalculatorPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import StorageEstimatorPage from './pages/StorageEstimatorPage.jsx';
import AwarenessPage from './pages/AwarenessPage.jsx';
import AiAssistantPage from './pages/AiAssistantPage.jsx';
import CommunityFeedbackPage from './pages/CommunityFeedbackPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';

const HISTORY_STORAGE_KEY = 'jalraksha_calc_history_v1';

function loadSavedHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const location = useLocation();
  const { themeMode, cycleTheme } = useTheme();
  const [apiStatus, setApiStatus] = useState({ state: 'checking', data: null });
  const [calculationHistory, setCalculationHistory] = useState(loadSavedHistory);
  const [calculationResult, setCalculationResult] = useState(
    () => loadSavedHistory()[0] || null
  );
  const [storageResult, setStorageResult] = useState(null);
  const [rainfallRecord, setRainfallRecord] = useState(null);
  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [feedbackList, setFeedbackList] = useState([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    checkApiHealth()
      .then((data) => {
        if (active) setApiStatus({ state: 'online', data });
      })
      .catch(() => {
        if (active) setApiStatus({ state: 'offline', data: null });
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveCalculation = (result) => {
    setCalculationResult(result);
    setCalculationHistory((prev) => {
      const updated = [result, ...prev].slice(0, 25);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      return updated;
    });
  };

  const handleClearHistory = () => {
    setCalculationHistory([]);
    setCalculationResult(null);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleLoadDemo = () => {
    const demoCalc = {
      ...calculateHarvestingPotential({
        roofArea: 120,
        rainfallMm: 900,
        runoffCoefficient: 0.85,
        roofTypeLabel: 'Concrete',
        rainfallPeriod: 'Annual',
      }),
      isDemo: true,
    };
    const demoStorage = calculateStorageDemand({
      people: 4,
      dailyDemandPerPerson: 135,
      storageDays: 30,
    });
    handleSaveCalculation(demoCalc);
    setStorageResult(demoStorage);
  };

  const handleSubmitFeedback = (entry) => {
    setFeedbackList((prev) => [entry, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        apiStatus={apiStatus}
        themeMode={themeMode}
        onCycleTheme={cycleTheme}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/dashboard"
            element={
              <DashboardPage
                calculationResult={calculationResult}
                calculationHistory={calculationHistory}
                storageResult={storageResult}
                onLoadDemo={handleLoadDemo}
              />
            }
          />
          <Route
            path="/calculator"
            element={
              <CalculatorPage
                calculationResult={calculationResult}
                calculationHistory={calculationHistory}
                onSaveCalculation={handleSaveCalculation}
                onClearHistory={handleClearHistory}
              />
            }
          />
          <Route
            path="/analytics"
            element={
              <AnalyticsPage
                calculationResult={calculationResult}
                rainfallRecord={rainfallRecord}
                onSaveRainfallRecord={setRainfallRecord}
              />
            }
          />
          <Route
            path="/storage"
            element={
              <StorageEstimatorPage
                storageResult={storageResult}
                calculationResult={calculationResult}
                onSaveStorage={setStorageResult}
              />
            }
          />
          <Route path="/awareness" element={<AwarenessPage />} />
          <Route
            path="/assistant"
            element={
              <AiAssistantPage
                calculationResult={calculationResult}
                storageResult={storageResult}
                aiRecommendations={aiRecommendations}
                onSaveAiRecommendations={setAiRecommendations}
              />
            }
          />
          <Route
            path="/feedback"
            element={
              <CommunityFeedbackPage
                feedbackList={feedbackList}
                onSubmitFeedback={handleSubmitFeedback}
              />
            }
          />
          <Route
            path="/reports"
            element={
              <ReportsPage
                calculationResult={calculationResult}
                calculationHistory={calculationHistory}
                storageResult={storageResult}
                rainfallRecord={rainfallRecord}
                aiRecommendations={aiRecommendations}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            <strong className="text-emerald-900">JALRAKSHA</strong> — Smart Rooftop Rainwater
            Harvesting Feasibility &amp; Awareness System
          </span>
          <span>VTU 1BCP308 · Topic 53 · SDG 6 &amp; SDG 13</span>
        </div>
      </footer>
    </div>
  );
}
