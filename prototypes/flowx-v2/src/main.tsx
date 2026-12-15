import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import './index.css';
import { StateProvider } from './state';
import Layout from './components/Layout';
import Home from './pages/Home';
import PlanProjects from './pages/PlanProjects';
import PlanProjectDetail from './pages/PlanProjectDetail';
import PlanTeam from './pages/PlanTeam';
import Talents from './pages/Talents';
import Hearing from './pages/Hearing';
import RunProjects from './pages/RunProjects';
import Causes from './pages/Causes';
import Trend from './pages/Trend';
import Measures from './pages/Measures';
import ReportPage from './pages/ReportPage';
import Products from './pages/Products';
import Periodic from './pages/Periodic';
import RetroPage from './pages/RetroPage';
import StrategyPage from './pages/StrategyPage';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <StateProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="plan/projects" element={<PlanProjects />} />
            <Route path="plan/projects/:id" element={<PlanProjectDetail />} />
            <Route path="plan/projects/:id/team" element={<PlanTeam />} />
            <Route path="plan/talents" element={<Talents />} />
            <Route path="plan/hearing" element={<Hearing />} />
            <Route path="run/projects" element={<RunProjects />} />
            <Route path="run/projects/:id/causes" element={<Causes />} />
            <Route path="run/projects/:id/trend" element={<Trend />} />
            <Route path="run/projects/:id/measures" element={<Measures />} />
            <Route path="run/projects/:id/report" element={<ReportPage />} />
            <Route path="run/products" element={<Products />} />
            <Route path="review/periodic" element={<Periodic />} />
            <Route path="review/retro/:id" element={<RetroPage />} />
            <Route path="review/strategy" element={<StrategyPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </StateProvider>
  </React.StrictMode>,
);
