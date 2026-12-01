import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminLogin, adminSignup } from '../services/api';
import './AdminLogin.css';

function AdminLogin() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let response;
      if (isLogin) {
        response = await adminLogin(username, password);
      } else {
        response = await adminSignup(username, password);
      }
      localStorage.setItem('adminId', response.data.id);
      localStorage.setItem('adminUsername', response.data.username);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(
        err.response?.data || (isLogin ? 'Invalid credentials' : 'Signup failed')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-center">
      <div className="auth-container animate-fade-in">
        <div className="auth-header">
          <h1 className="navbar-brand" style={{ fontSize: '2rem', cursor: 'pointer' }} onClick={() => navigate('/')}>
            Kuizu
          </h1>
          <p className="text-muted mt-sm">
            {isLogin ? 'Sign in to manage your quizzes' : 'Create your admin account'}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            className={`auth-tab ${isLogin ? 'active' : ''}`}
            onClick={() => { setIsLogin(true); setError(''); }}
          >
            Login
          </button>
          <button
            className={`auth-tab ${!isLogin ? 'active' : ''}`}
            onClick={() => { setIsLogin(false); setError(''); }}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              className="input-field"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input-field"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
          >
            {loading ? (
              <span className="btn-loading">
                <span className="loader" style={{ width: 20, height: 20, borderWidth: 2 }}></span>
                Processing...
              </span>
            ) : (
              isLogin ? '🔑 Sign In' : '✨ Create Account'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;
