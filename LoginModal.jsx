// frontend/src/components/LoginModal.jsx
import { useState } from 'react';
import { authAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginModal({ onClose, onSuccess, openRegister }) {
  const { login } = useAuth();
  const [email, setEmail]   = useState('');
  const [pass, setPass]     = useState('');
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await authAPI.login({ email: email.trim().toLowerCase(), password: pass });
      login(res.data.token, res.data.user);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally { setLoading(false); }
  }

  return (
    <div className="modal open">
      <div className="modal-box">
        <button className="close-btn" onClick={onClose}>✕</button>
        <h3 className="m-title">Welcome Back 🌸</h3>
        {error && <div className="alert err show">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="fg"><label>Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" autoComplete="email" maxLength="100"/>
          </div>
          <div className="fg"><label>Password</label>
            <input type="password" required value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••" autoComplete="current-password"/>
          </div>
          <button type="submit" className="btn btn-rose btn-block" disabled={loading}>
            {loading ? 'Verifying...' : 'Login'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '.9rem', color: 'var(--muted)', fontSize: '.86rem' }}>
          No account? <a href="#" onClick={e => { e.preventDefault(); openRegister(); }} style={{ color: 'var(--rose)', fontWeight: 600 }}>Sign up free</a>
        </p>
      </div>
    </div>
  );
}
