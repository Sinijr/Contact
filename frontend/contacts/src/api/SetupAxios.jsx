import axios from 'axios';

const EMAIL_UNVERIFIED_MSG =
    'Please verify your email address to access this resource.';

let refreshPromise = null;

export function clearSessionAndRedirect(target = '/login?expired=true') {
    localStorage.removeItem('user');
    localStorage.removeItem('session_expires_at');
    window.location.replace(target);
}

function saveSessionExpiry(sessionExpiresAt) {
    if (!sessionExpiresAt) return;
    localStorage.setItem('session_expires_at', String(sessionExpiresAt));
    window.dispatchEvent(new Event('session-updated'));
}

export function refreshSession() {
    if (!refreshPromise) {
        refreshPromise = axios
            .post('/api/auth/refresh/')
            .then((res) => {
                saveSessionExpiry(res.data?.session_expires_at);
                return res;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
}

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

        if (
            status === 401 &&
            originalRequest &&
            !isAuthEndpoint &&
            !originalRequest._retry
        ) {
            originalRequest._retry = true;

            try {
                await refreshSession();
                return axios(originalRequest);
            } catch (refreshError) {
                const path = window.location.pathname;
                if (!path.includes('/login') && !path.includes('/register')) {
                    clearSessionAndRedirect('/login?expired=true');
                }
                return Promise.reject(refreshError);
            }
        }

        if (
            status === 403 &&
            error.response?.data?.detail === EMAIL_UNVERIFIED_MSG
        ) {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                try {
                    const parsed = JSON.parse(storedUser);
                    if (parsed && typeof parsed === 'object') {
                        localStorage.setItem(
                            'user',
                            JSON.stringify({ ...parsed, is_email_verified: false })
                        );
                    }
                } catch {
                    // Ignore malformed localStorage payload
                }
            }

            const path = window.location.pathname;
            if (
                !path.includes('/verify-email') &&
                !path.includes('/login') &&
                !path.includes('/register')
            ) {
                window.location.replace('/verify-email');
            }
        }

        return Promise.reject(error);
    }
);