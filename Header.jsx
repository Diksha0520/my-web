// frontend/src/components/Header.jsx
import { useAuth } from '../context/AuthContext';

export default function Header({ page, goTo, openModal, onLogout }) {
  const { user, isAdmin } = useAuth();
  const navLinks = [
    ['home','Home'],['why','Why Us'],['symptoms','Symptoms'],
    ['exercises','Exercises'],['doctors','Doctors'],['contact','Contact'],
  ];

  return (
    <header className="hdr">
      <div className="hdr-inner">
        <div className="logo" onClick={() => goTo('home')}>🌸 Aarogy<span>ashree</span></div>
        <ul className="nav">
          {navLinks.map(([p,l]) => (
            <li key={p}><a className={page === p ? 'active' : ''} onClick={() => goTo(p)}>{l}</a></li>
          ))}
          {user && <li><a className={page === 'dashboard' ? 'active' : ''} onClick={() => goTo('dashboard')}>Dashboard</a></li>}
          {isAdmin && <li><a className={page === 'database' ? 'active' : ''} onClick={() => goTo('database')} style={{ color: 'var(--rose)', fontWeight: 600 }}>🛡️ DB Admin</a></li>}
        </ul>
        <div className="hdr-actions">
          {user ? (
            <div className="avatar-chip">
              <div className="avatar">{user.name[0].toUpperCase()}</div>
              <span style={{ fontSize: '.85rem', fontWeight: 600 }}>{user.name.split(' ')[0]}</span>
              <span className="sec-badge">Secure</span>
              <button className="btn btn-outline btn-sm" onClick={() => goTo('dashboard')}>Dashboard</button>
              <button className="btn btn-rose btn-sm" onClick={onLogout}>Logout</button>
            </div>
          ) : (
            <>
              <button className="btn btn-outline" onClick={() => openModal('login')}>Login</button>
              <button className="btn btn-rose" onClick={() => openModal('register')}>Sign Up</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
