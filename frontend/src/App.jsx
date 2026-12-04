import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegistrationPage from './pages/RegistrationPage';
import HotspotPredictionPage from './pages/HotspotPredictionPage';
import DataManagementPage from './pages/DataManagementPage';
import CommunityReportsPage from './pages/CommunityReportsPage';
import Dashboard from './pages/Dashboard';
import AnalyticsPage from './pages/AnalyticsPage';
import CrimePredictionPage from './pages/CrimePredictionPage';
import SafestPathPage from './pages/SafestPathPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegistrationPage />} />
            
            {/* Protected routes - accessible by both roles */}
            <Route element={<ProtectedRoute />}>
              <Route path="/law-enforcement-dashboard" element={<Dashboard />} />
              <Route path="/safest-path" element={<SafestPathPage />} />
              <Route path="/crime-prediction" element={<CrimePredictionPage />} />
            </Route>
            
            {/* Protected routes - only for officials */}
            <Route element={<ProtectedRoute requiredRole="official" />}>
              <Route path="/hotspot-prediction" element={<HotspotPredictionPage />} />
              <Route path="/data-management" element={<DataManagementPage />} /> 
              <Route path="/community-reports" element={<CommunityReportsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
