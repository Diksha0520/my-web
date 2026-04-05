// frontend/src/components/RegisterModal.jsx
import { useState } from 'react';
import { authAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';

function pwStrength(pw) {
  if (!pw) return { score: 0, label: '', cls: 's0' };
  let s = 0;
  if (pw.length >= 8)  s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  s = Math.min(4, s);
  const labels = ['','Weak','Fair','Good','Strong'];
  const cls    = ['s0','s1','s2','s3','s4'];
  return { score: s, label: labels[s], cls: cls[s] };
}

export default function RegisterModal({ onClose, onSuccess, openLogin }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ name:'', email:'', phone:'', age:'', password:'' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const pw = pwStrength(form.password);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (pw.score < 2) { setError('Password is too weak. Add uppercase letters and numbers.'); return; }
    setLoading(true);
    try {
      const res = await authAPI.register(form);
      login(res.data.token, res.data.user);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  }

  return (
    <div className="modal open">
      <div className="modal-box">
        <button className="close-btn" onClick={onClose}>✕</button>
        <h3 className="m-title">Create Account 🌺</h3>
        {error && <div className="alert err show">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="fg"><label>Full Name</label>
            <input type="text" required value={form.name} onChange={e => set('name',e.target.value)} placeholder="Your full name" maxLength="100"/>
          </div>
          <div className="f2">
            <div className="fg"><label>Email</label>
              <input type="email" required value={form.email} onChange={e => set('email',e.target.value)} placeholder="your@email.com" maxLength="100"/>
            </div>
            <div className="fg"><label>Phone</label>
              <input type="tel" value={form.phone} onChange={e => set('phone',e.target.value)} placeholder="+91..." maxLength="20"/>
            </div>
          </div>
          <div className="fg"><label>Age</label>
            <input type="number" value={form.age} onChange={e => set('age',e.target.value)} min="13" max="120" placeholder="Your age"/>
          </div>
          <div className="fg">
            <label>Password (min 8 chars)</label>
            <input type="password" required value={form.password} onChange={e => set('password',e.target.value)} placeholder="••••••••" minLength="8" maxLength="128"/>
            {form.password && (
              <div className="pw-meter">
                <div className="pw-bar-bg"><div className={`pw-bar pw-${pw.cls}`}/></div>
                <span className={`pw-label pw-c${pw.score}`}>{pw.label}</span>
              </div>
            )}
          </div>
          <button type="submit" className="btn btn-rose btn-block" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '.9rem', color: 'var(--muted)', fontSize: '.86rem' }}>
          Already have an account? <a href="#" onClick={e => { e.preventDefault(); openLogin(); }} style={{ color: 'var(--rose)', fontWeight: 600 }}>Login</a>
        </p>
      </div>
    </div>
  );
}
