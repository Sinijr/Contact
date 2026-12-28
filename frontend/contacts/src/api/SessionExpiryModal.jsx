import axios from 'axios';
import { useEffect, useState } from 'react';
import {
    clearSessionAndRedirect,
    refreshSession,
} from '../../api/setupAxios';

const WARNING_BEFORE_MS = 2 * 60 * 1000;

export function SessionExpiryModal() {
    const [showExpiryWarning, setShowExpiryWarning] = useState(false);

    useEffect(() => {
        const checkSession = () => {
            const path = window.location.pathname;
            if (path.includes('/login') || path.includes('/register')) {
                setShowExpiryWarning(false);
                return;
            }

            const expiresAt = Number(localStorage.getItem('session_expires_at'));
            if (!expiresAt) {
                setShowExpiryWarning(false);
                return;
            }

            const timeLeft = expiresAt - Date.now();

            if (timeLeft <= 0) {
                clearSessionAndRedirect('/login?expired=true');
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
            await refreshSession();
            setShowExpiryWarning(false);
        } catch {
            clearSessionAndRedirect('/login?expired=true');
        }
    };

    const handleGoToLogin = async () => {
        try {
            await axios.post('/api/auth/logout/');
        } catch {
            // Ignore logout errors if already expired
        } finally {
            clearSessionAndRedirect('/login');
        }
    };

    if (!showExpiryWarning) return null;

    return (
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
    );
}