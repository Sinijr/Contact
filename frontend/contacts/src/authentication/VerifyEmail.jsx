import axios from 'axios';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Auth.css';

const RESEND_COOLDOWN_SECONDS = 60;

function readStoredUser() {
    try {
        const raw = localStorage.getItem('user');
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
        return null;
    }
}

function updateStoredUser(patch) {
    const current = readStoredUser() || {};
    localStorage.setItem('user', JSON.stringify({ ...current, ...patch }));
}

export function VerifyEmail() {
    const navigate = useNavigate();
    const location = useLocation();
    const routeState = location.state || {};

    const [email, setEmail] = useState(() => readStoredUser()?.email || '');
    const [code, setCode] = useState('');
    const [error, setError] = useState(() =>
        routeState.otpSent === false
            ? routeState.message ||
            'We could not send the verification email. Please request a new code.'
            : null
    );
    const [success, setSuccess] = useState(() =>
        routeState.otpSent === true
            ? routeState.message || 'A 6-digit verification code has been sent to your email.'
            : null
    );
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [cooldown, setCooldown] = useState(() =>
        routeState.otpSent === true ? RESEND_COOLDOWN_SECONDS : 0
    );

    // Sync email and verification status on mount/reload without triggering OTP resend
    useEffect(() => {
        let active = true;

        const syncProfile = async () => {
            try {
                const res = await axios.get('/api/auth/profile/');
                if (!active || !res.data || typeof res.data !== 'object') return;

                if (res.data.email) {
                    setEmail(res.data.email);
                }

                if (res.data.is_email_verified === true) {
                    updateStoredUser({ ...res.data, is_email_verified: true });
                    navigate('/contacts', { replace: true });
                } else if (res.data.is_email_verified === false) {
                    updateStoredUser({ is_email_verified: false });
                }
            } catch {
                // 401 is handled by the Axios interceptor in App.jsx
            }
        };

        syncProfile();
        return () => {
            active = false;
        };
    }, [navigate]);

    useEffect(() => {
        if (cooldown <= 0) return undefined;

        const timerId = setInterval(() => {
            setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);

        return () => clearInterval(timerId);
    }, [cooldown]);

    const handleCodeChange = (e) => {
        const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
        setCode(digitsOnly);
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (code.length !== 6) {
            setError('Please enter the 6-digit verification code.');
            return;
        }

        setIsSubmitting(true);
        try {
            await axios.post('/api/auth/verify-email/', { code });
            updateStoredUser({ is_email_verified: true });
            navigate('/contacts', { replace: true });
        } catch (err) {
            const data = err.response?.data;
            const codeError = Array.isArray(data?.code) ? data.code[0] : data?.code;
            setError(
                data?.error ||
                data?.detail ||
                codeError ||
                'Verification failed. Please check the code and try again.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResend = async () => {
        if (cooldown > 0 || isResending) return;

        setError(null);
        setSuccess(null);
        setIsResending(true);

        try {
            const res = await axios.post('/api/auth/resend-otp/');
            const msg = res.data?.message;

            if (msg === 'Email is already verified.') {
                updateStoredUser({ is_email_verified: true });
                navigate('/contacts', { replace: true });
                return;
            }

            setCode('');
            setSuccess(msg || 'A new verification code has been sent.');
            setCooldown(RESEND_COOLDOWN_SECONDS);
        } catch (err) {
            const status = err.response?.status;
            const data = err.response?.data;
            const msg =
                data?.error ||
                data?.detail ||
                'Failed to resend verification email. Please try again.';

            if (status === 429) {
                const match = msg.match(/(\d+)\s*second/i);
                setCooldown(match ? Number(match[1]) : RESEND_COOLDOWN_SECONDS);
            }

            setError(msg);
        } finally {
            setIsResending(false);
        }
    };

    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            await axios.post('/api/auth/logout/');
        } catch {
            // Clear local session even if the backend token already expired
        } finally {
            localStorage.removeItem('user');
            localStorage.removeItem('session_expires_at');
            window.location.replace('/login');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2 className="auth-title">Verify Your Email</h2>

                <p
                    style={{
                        textAlign: 'center',
                        marginTop: '-0.5rem',
                        marginBottom: '1.25rem',
                        fontSize: '0.95rem',
                        opacity: 0.85,
                    }}
                >
                    Enter the 6-digit code sent to{' '}
                    <strong>{email || 'your email address'}</strong>.
                </p>

                {error && <div className="error-alert">{error}</div>}

                {success && (
                    <div
                        style={{
                            backgroundColor: '#e6f4ea',
                            color: '#1e7e34',
                            border: '1px solid #b7dfbf',
                            borderRadius: '6px',
                            padding: '0.75rem 1rem',
                            marginBottom: '1rem',
                            fontSize: '0.9rem',
                        }}
                    >
                        {success}
                    </div>
                )}

                <form className="auth-form" onSubmit={handleVerify}>
                    <div className="form-group">
                        <label htmlFor="otp-code">Verification Code</label>
                        <input
                            type="text"
                            id="otp-code"
                            name="code"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            value={code}
                            onChange={handleCodeChange}
                            placeholder="000000"
                            required
                            style={{
                                textAlign: 'center',
                                letterSpacing: '0.4rem',
                                fontSize: '1.25rem',
                                fontWeight: 600,
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-button"
                        disabled={isSubmitting || code.length !== 6}
                    >
                        {isSubmitting ? (
                            <>
                                <span className="spinner"></span> Verifying...
                            </>
                        ) : (
                            'Verify Email'
                        )}
                    </button>
                </form>

                <div
                    className="auth-footer"
                    style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
                >
                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={cooldown > 0 || isResending}
                        style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            fontSize: '0.95rem',
                            cursor: cooldown > 0 || isResending ? 'not-allowed' : 'pointer',
                            opacity: cooldown > 0 || isResending ? 0.6 : 1,
                            textDecoration: 'underline',
                        }}
                    >
                        {isResending
                            ? 'Sending new code...'
                            : cooldown > 0
                                ? `Resend code in ${cooldown}s`
                                : 'Resend code'}
                    </button>

                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            fontSize: '0.9rem',
                            color: '#b00020',
                            cursor: isLoggingOut ? 'not-allowed' : 'pointer',
                            opacity: isLoggingOut ? 0.6 : 1,
                        }}
                    >
                        {isLoggingOut ? 'Logging out...' : 'Use a different account (Log out)'}
                    </button>
                </div>
            </div>
        </div>
    );
}