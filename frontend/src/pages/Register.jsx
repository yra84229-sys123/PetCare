import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { BACKEND_ORIGIN } from '../services/api';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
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

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/register', {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      const { token, user } = response.data;

      sessionStorage.setItem('petcare_token', token);
      sessionStorage.setItem(
        'petcare_logged_in_user',
        JSON.stringify(user)
      );

      alert('Registration successful! Redirecting...');
      navigate('/user/dashboard', { replace: true });
    } catch (error) {
      const errors = error.response?.data?.errors;
      const message = !error.response
        ? `Cannot reach the Laravel API at ${error.config?.baseURL || BACKEND_ORIGIN}. Make sure your backend server is running.`
        : errors
          ? Object.values(errors).flat().join('\n')
          : error.response?.data?.message ||
            'Unable to register. Please check your Laravel server and try again.';

      alert(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = () => {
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

            <h2>Create Account</h2>
            <p className="login-subtitle">
              Join us to easily book and manage pet appointments.
            </p>

            <form onSubmit={handleRegister} className="auth-form">
              <div className="form-group">
                <label htmlFor="regName">Full Name</label>
                <input
                  type="text"
                  id="regName"
                  className="form-control"
                  placeholder="Enter your full name"
                  required
                  maxLength={255}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="regEmail">Email Address</label>
                <input
                  type="email"
                  id="regEmail"
                  className="form-control"
                  placeholder="Enter your email"
                  required
                  maxLength={255}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group auth-password-group">
                <label htmlFor="regPassword">Password</label>
                <div className="auth-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="regPassword"
                    className="form-control"
                    placeholder="Create a password (minimum 8 characters)"
                    required
                    minLength={8}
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
                {loading ? 'Creating Account...' : 'Sign Up'}
              </button>

              <div className="auth-divider">
                <hr className="auth-divider-line" />
                <span className="auth-divider-text">OR</span>
                <hr className="auth-divider-line" />
              </div>

              <button
                type="button"
                onClick={handleGoogleRegister}
                className="btn-outline login-btn google-btn"
              >
                <img
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                  alt="Google"
                />
                Sign up with Google
              </button>

              <div className="register-prompt">
                Already have an account? <Link to="/login">Login here</Link>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Register;