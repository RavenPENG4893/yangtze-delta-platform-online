import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/hooks/useTheme';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import MainLayout from '@/layouts/MainLayout';
import LoginPage from '@/pages/LoginPage';
import DigitalTrafficPage from '@/pages/DigitalTraffic';
import SmartScenePage from '@/pages/SmartScene';
import CarbonPollutionPage from '@/pages/CarbonPollution';
import CluePushPage from '@/pages/CluePush';
import EnvironmentPage from '@/pages/Environment';
import SmartOfficePage from '@/pages/SmartOffice';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/digital-traffic" replace /> : <LoginPage />} />
      <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/digital-traffic" replace />} />
        <Route path="digital-traffic" element={<DigitalTrafficPage />} />
        <Route path="carbon-pollution" element={<CarbonPollutionPage />} />
        <Route path="environment" element={<EnvironmentPage />} />
        <Route path="smart-scene" element={<SmartScenePage />} />
        <Route path="clue-push" element={<CluePushPage />} />
        <Route path="smart-office" element={<SmartOfficePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
