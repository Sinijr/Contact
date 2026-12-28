import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import './Auth.css';
import { useState } from 'react';

export function Login() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const isExpired = new URLSearchParams(window.location.search).get('expired') === 'true';

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const response = await axios.post('/api/auth/login/', formData);
            const { user, session_expires_at } = response.data;

            localStorage.setItem('user', JSON.stringify(user));
            if (session_expires_at) {
                localStorage.setItem(
                    'session_expires_at',
                    String(session_expires_at)
                );
                window.dispatchEvent(new Event('session-updated'));
            }

            if (user?.is_email_verified === false) {
                navigate('/verify-email', { replace: true });
            } else {
                navigate('/contacts', { replace: true });
            }
        } catch (error) {
            console.error(error);
            if (error.response && error.response.data) {
                const serverError =
                    error.response.data.non_field_errors?.[0] ||
                    error.response.data.detail ||
                    'Invalid Email or Password';
                setError(serverError);
            } else {
                setError('Network error. Please check your connection.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2 className="auth-title">Welcome Back</h2>

                {isExpired && !error && (
                    <div className="error-alert">
                        Your session has expired. Please log in again to continue.
                    </div>
                )}

                {error && <div className="error-alert">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            onChange={handleChange}
                            value={formData.password}
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-button"
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <><span className="spinner"></span> Logging in...</>
                        ) : (
                            'Log In'
                        )}
                    </button>
                </form>

                <div className="auth-footer">
                    Don't have an account? <Link to="/register" className="auth-link">Sign up</Link>
                </div>
            </div>
        </div>
    );
}