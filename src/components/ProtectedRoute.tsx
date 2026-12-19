import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Spinner } from './ui/Spinner';
import type { Role } from '../types';

export function ProtectedRoute({ allowedRoles }: { allowedRoles: Role[] }) {
  const { user, profile, loading } = useAuth();

  if (loading) return <Spinner size="lg" />;
  if (!user) return <Navigate to="/login" replace />;
  if (!profile) return <Spinner size="lg" />;
  if (!allowedRoles.includes(profile.role)) {
    return <Navigate to={profile.role === 'clinic' ? '/clinic' : profile.role === 'hospital' ? '/hospital' : '/admin'} replace />;
  }
  return <Outlet />;
}

export function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <Spinner size="lg" />;
  if (user && profile) {
    const path =
      profile.role === 'clinic' ? '/clinic' : profile.role === 'hospital' ? '/hospital' : '/admin';
    return <Navigate to={path} replace />;
  }
  return <>{children}</>;
}