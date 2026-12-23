import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import './App.css';
import { ListContacts } from './components/listcontacts/ListContacts';
import { ContactDetail } from './components/contactdetail/ContactDetail';
import { EditContactForm } from './components/editcontact/EditContactForm';
import { CreateContactForm } from './components/createcontact/CreateContactForm';
import { Login } from './authentication/Login';
import { Register } from './authentication/Register';
import { Profile } from './components/profile/Profile';
import axios from 'axios';
import { ProtectedRoute } from './authentication/protectedroutes/ProtectedRoute';
import { useEffect, useState } from 'react';

const WARNING_BEFORE_MS = 1 * 60 * 1000; // Warn 2 minutes before expiry

axios.defaults.baseURL = 'http://localhost:8000';
axios.defaults.withCredentials = true;

axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || '';

    const isAuthEndpoint =
      url.includes('/api/auth/login/') ||
      url.includes('/api/auth/register/') ||
      url.includes('/api/auth/refresh/');

    if (status === 401 && !isAuthEndpoint && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshRes = await axios.post('/api/auth/refresh/');
        if (refreshRes.data?.session_expires_at) {
          localStorage.setItem(
            'session_expires_at',
            String(refreshRes.data.session_expires_at)
          );
          window.dispatchEvent(new Event('session-updated'));
        }
        return axios(originalRequest);
      } catch (refreshError) {
        const path = window.location.pathname;
        if (!path.includes('/login') && !path.includes('/register')) {
          localStorage.removeItem('user');
          localStorage.removeItem('session_expires_at');
          window.location.replace('/login?expired=true');
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

function App() {
  const [showExpiryWarning, setShowExpiryWarning] = useState(false);

  useEffect(() => {
    const checkSession = () => {
      const path = window.location.pathname;
      if (path.includes('/login') || path.includes('/register')) {
        setShowExpiryWarning(false);
        return;
      }

      const expiresAt = Number(localStorage.getItem('session_expires_at'));
      if (!expiresAt) return;

      const timeLeft = expiresAt - Date.now();

      if (timeLeft <= 0) {
        localStorage.removeItem('user');
        localStorage.removeItem('session_expires_at');
        window.location.replace('/login?expired=true');
      } else if (timeLeft <= WARNING_BEFORE_MS) {
        setShowExpiryWarning(true);
      } else {
        setShowExpiryWarning(false);
      }
    };

    checkSession();
    const intervalId = setInterval(checkSession, 10_000);
    window.addEventListener('session-updated', checkSession);
    document.addEventListener('visibilitychange', checkSession);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('session-updated', checkSession);
      document.removeEventListener('visibilitychange', checkSession);
    };
  }, []);

  const handleStayLoggedIn = async () => {
    try {
      const res = await axios.post('/api/auth/refresh/');
      if (res.data?.session_expires_at) {
        localStorage.setItem(
          'session_expires_at',
          String(res.data.session_expires_at)
        );
        window.dispatchEvent(new Event('session-updated'));
      }
      setShowExpiryWarning(false);
    } catch {
      localStorage.removeItem('user');
      localStorage.removeItem('session_expires_at');
      window.location.replace('/login?expired=true');
    }
  };

  const handleGoToLogin = async () => {
    try {
      await axios.post('/api/auth/logout/');
    } catch {
      // Ignore logout errors if already expired
    } finally {
      localStorage.removeItem('user');
      localStorage.removeItem('session_expires_at');
      window.location.replace('/login');
    }
  };

  return (
    <>
      {showExpiryWarning && (
        <div className="session-modal-overlay">
          <div className="session-modal">
            <h2>Session Expiring Soon</h2>
            <p>
              Your session will expire in under 2 minutes. Please save your work, or choose below.
            </p>
            <div className="session-modal-actions">
              <button
                type="button"
                onClick={handleStayLoggedIn}
                className="session-btn session-btn-primary"
              >
                Stay Logged In
              </button>
              <button
                type="button"
                onClick={handleGoToLogin}
                className="session-btn session-btn-secondary"
              >
                Log In Again
              </button>
            </div>
          </div>
        </div>
      )}

      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Navigate to='/login' />} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route
            path='/contacts'
            element={
              <ProtectedRoute>
                <ListContacts />
              </ProtectedRoute>
            }
          />
          <Route
            path='/profile'
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path='/contacts/:id/'
            element={
              <ProtectedRoute>
                <ContactDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path='/contacts/:id/edit/'
            element={
              <ProtectedRoute>
                <EditContactForm />
              </ProtectedRoute>
            }
          />
          <Route
            path='/contacts/create/'
            element={
              <ProtectedRoute>
                <CreateContactForm />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;