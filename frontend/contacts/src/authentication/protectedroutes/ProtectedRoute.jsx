import { Navigate } from 'react-router-dom';

export function ProtectedRoute({ children, requireVerified = true }) {
  const rawUser = localStorage.getItem('user');

  if (!rawUser) {
    return <Navigate to="/login" replace />;
  }

  let user;
  try {
    user = JSON.parse(rawUser);
  } catch {
    user = null;
  }

  if (!user || typeof user !== 'object') {
    localStorage.removeItem('user');
    localStorage.removeItem('session_expires_at');
    return <Navigate to="/login" replace />;
  }

  if (requireVerified && user.is_email_verified === false) {
    return <Navigate to="/verify-email" replace />;
  }

  if (!requireVerified && user.is_email_verified === true) {
    return <Navigate to="/contacts" replace />;
  }

  return children;
}