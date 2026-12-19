import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ClinicDashboard from './pages/ClinicDashboard';
import HospitalDashboard from './pages/HospitalDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminFacilities from './pages/AdminFacilities';
import AdminReferrals from './pages/AdminReferrals';
import CreateReferral from './pages/CreateReferral';
import ReferralDetails from './pages/ReferralDetails';
import QRScan from './pages/QRScan';
import AlertsPage from './pages/AlertsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import Settings from './pages/Settings';
import { useAuth } from './contexts/AuthContext';

function RootRedirect() {
  const { user, profile, loading } = useAuth();
  if (loading) return null;
  if (!user || !profile) return <Navigate to="/" replace />;
  const path =
    profile.role === 'clinic' ? '/clinic' : profile.role === 'hospital' ? '/hospital' : '/admin';
  return <Navigate to={path} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
      <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
      <Route path="/app" element={<RootRedirect />} />

      {/* Clinic routes */}
      <Route element={<ProtectedRoute allowedRoles={['clinic']} />}>
        <Route path="/clinic" element={<ClinicDashboard />} />
        <Route path="/clinic/referrals/new" element={<CreateReferral />} />
        <Route path="/clinic/analytics" element={<AnalyticsPage />} />
        <Route path="/clinic/alerts" element={<AlertsPage />} />
      </Route>

      {/* Hospital routes */}
      <Route element={<ProtectedRoute allowedRoles={['hospital']} />}>
        <Route path="/hospital" element={<HospitalDashboard />} />
        <Route path="/hospital/analytics" element={<AnalyticsPage />} />
        <Route path="/hospital/alerts" element={<AlertsPage />} />
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/facilities" element={<AdminFacilities />} />
        <Route path="/admin/referrals" element={<AdminReferrals />} />
        <Route path="/admin/analytics" element={<AnalyticsPage />} />
        <Route path="/admin/alerts" element={<AlertsPage />} />
      </Route>

      {/* Shared authenticated routes */}
      <Route element={<ProtectedRoute allowedRoles={['clinic', 'hospital', 'admin']} />}>
        <Route path="/referrals/:id" element={<ReferralDetails />} />
        <Route path="/scan" element={<QRScan />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}