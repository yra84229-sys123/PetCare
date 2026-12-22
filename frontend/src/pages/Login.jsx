import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { BACKEND_ORIGIN } from '../services/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const authSection = document.querySelector('.auth-section');

    if (authSection) {
      authSection.style.opacity = '1';
      authSection.style.transition = 'none';
    }

    const userJson = sessionStorage.getItem('petcare_logged_in_user');

    if (userJson) {
      try {
        const user = JSON.parse(userJson);

        navigate(
          user.role === 'admin'
            ? '/admin/dashboard'
            : '/user/dashboard',
          { replace: true }
        );
      } catch {
        sessionStorage.removeItem('petcare_logged_in_user');
        sessionStorage.removeItem('petcare_token');
      }
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/login', {
        email: email.trim().toLowerCase(),
        password,
      });

      const { token, user } = response.data;

      sessionStorage.setItem('petcare_token', token);
      sessionStorage.setItem(
        'petcare_logged_in_user',
        JSON.stringify(user)
      );

      alert('Login successful! Redirecting...');

      const authSection = document.querySelector('.auth-section');

      if (authSection) {
        authSection.style.opacity = '0';
        authSection.style.transition = 'opacity 0.28s ease-out';
      }

      setTimeout(() => {
        navigate(
          user.role === 'admin'
            ? '/admin/dashboard'
            : '/user/dashboard',
          { replace: true }
        );
      }, 280);

} catch (error) {
  console.error('Login error:', error);
  console.error('API response:', error.response?.data);
  console.error('Request URL:', error.config?.url);
  console.error('Backend URL:', error.config?.baseURL);

  const errors = error.response?.data?.errors;

  const message = !error.response
    ? `Cannot reach the Laravel API at ${error.config?.baseURL || BACKEND_ORIGIN}. Make sure your backend server is running and CORS is enabled.`
    : errors
      ? Object.values(errors).flat().join('\n')
      : error.response?.data?.message ||
        error.message ||
        'Login failed. Please check the browser console.';

  alert(message);
}
finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${BACKEND_ORIGIN}/auth/google/redirect`;
  };

  return (
    <main>
      <section className="auth-section">
        <div className="login-bg-decor left-decor"></div>
        <div className="login-bg-decor right-decor"></div>

        <div className="login-page-wrapper">
          <div className="login-card">
            <div className="auth-badge">
              <i className="fas fa-paw"></i>
            </div>

            <h2>Login</h2>
            <p className="login-subtitle">
              Welcome back! Please login to your account.
            </p>

            <form onSubmit={handleLogin} className="auth-form">
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  className="form-control"
                  placeholder="Enter your email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group auth-password-group">
                <div className="password-header">
                  <label htmlFor="password">Password</label>
                  <Link to="#" className="forgot-link">
                    Forgot Password?
                  </Link>
                </div>

                <div className="auth-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    className="form-control"
                    placeholder="Enter your password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />

                  <i
                    className={`far ${showPassword ? 'fa-eye' : 'fa-eye-slash'} toggle-pw`}
                    onClick={() => setShowPassword(!showPassword)}
                    role="button"
                    tabIndex={0}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setShowPassword(!showPassword);
                      }
                    }}
                  ></i>
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary login-btn"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>

              <div className="auth-divider">
                <hr className="auth-divider-line" />
                <span className="auth-divider-text">OR</span>
                <hr className="auth-divider-line" />
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="btn-outline login-btn google-btn"
              >
                <img
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                  alt="Google"
                />
                Sign in with Google
              </button>

              <div className="register-prompt">
                Don't have an account? <Link to="/register">Register here</Link>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Login;
