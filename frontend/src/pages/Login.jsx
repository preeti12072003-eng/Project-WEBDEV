import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, homeForRole } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      const user = await login(form.email, form.password);
      navigate(homeForRole(user.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-left">
        <div className="login-brand">
          🌿 Food Rescue Network
        </div>

        <div className="login-content">
          <span className="login-tag">TOGETHER FOR A BETTER TOMORROW</span>

          <h1>Share Food.<br />Spread Happiness.</h1>

          <p>
            Every meal matters. Connect with people,
            share surplus food and help reduce food waste.
            Together, we can make a difference.
          </p>

          <div className="login-features">
            <div>🌱 Reduce Food Waste</div>
            <div>❤️ Help People in Need</div>
            <div>🤝 Build a Better Community</div>
          </div>
        </div>

        <div className="login-footer">
          Making the world a better place, one meal at a time.
        </div>
      </div>

      <div className="login-right">

        <div className="card auth-card">

          <div className="login-icon">🌿</div>

          <h2>Welcome Back!</h2>

          <p className="muted">
            Login to your account and make a difference.
          </p>

          {error && (
            <div className="alert alert-error">{error}</div>
          )}

          <form onSubmit={onSubmit}>

            <label>Email Address</label>

            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={onChange}
              required
            />

            <label>Password</label>

            <input
              name="password"
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={onChange}
              required
            />

            <button
              className="btn btn-primary"
              disabled={busy}
            >
              {busy ? 'Logging in...' : 'Login to Account →'}
            </button>

          </form>

          <p className="muted small">
            Don't have an account?{' '}
            <Link to="/register">Create Account</Link>
          </p>

        </div>

      </div>

    </div>
  );
}