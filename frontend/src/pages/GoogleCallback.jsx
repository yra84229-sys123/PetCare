import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';

const GoogleCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState('Signing in with Google...');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const code = searchParams.get('code');

    if (!code) {
      setMessage('Google sign-in code is missing. Returning to login...');
      const timer = setTimeout(() => navigate('/login', { replace: true }), 1800);
      return () => clearTimeout(timer);
    }

    const exchangeCode = async () => {
      try {
        const response = await api.post('/auth/google/exchange', { code });
        const { token, user } = response.data;

        if (!token || !user || user.role !== 'user') {
          throw new Error('Invalid Google sign-in response.');
        }

        sessionStorage.setItem('petcare_token', token);
        sessionStorage.setItem(
          'petcare_logged_in_user',
          JSON.stringify(user)
        );

        navigate('/user/dashboard', { replace: true });
      } catch (error) {
        console.error('Google sign-in exchange failed:', error.response?.data || error);
        setMessage(
          error.response?.data?.message ||
          'Google sign-in failed. Please try again.'
        );

        sessionStorage.removeItem('petcare_token');
        sessionStorage.removeItem('petcare_logged_in_user');

        setTimeout(() => navigate('/login', { replace: true }), 2500);
      }
    };

    exchangeCode();
  }, [navigate, searchParams]);

  return (
    <main>
      <section className="auth-section">
        <div className="login-page-wrapper">
          <div className="login-card">
            <div className="auth-badge">
              <i className="fas fa-paw"></i>
            </div>
            <h2>Google Sign-In</h2>
            <p className="login-subtitle">{message}</p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default GoogleCallback;