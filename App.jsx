// frontend/src/App.jsx
import { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import Header from './components/Header';
import LoginModal from './components/LoginModal';
import RegisterModal from './components/RegisterModal';
import HealthModal from './components/HealthModal';
import ConsultModal from './components/ConsultModal';
import AIModal from './components/AIModal';
import Chatbot from './components/Chatbot';
import HomePage from './pages/HomePage';
import WhyPage from './pages/WhyPage';
import SymptomsPage from './pages/SymptomsPage';
import ExercisesPage from './pages/ExercisesPage';
import DoctorsPage from './pages/DoctorsPage';
import DashboardPage from './pages/DashboardPage';
import DatabasePage from './pages/DatabasePage';
import ContactPage from './pages/ContactPage';
import './styles/main.css';

export default function App() {
  const [page, setPage]         = useState('home');
  const [modal, setModal]       = useState(null); // 'login'|'register'|'health'|'consult'|'ai'
  const { user, logout, loading } = useAuth();

  function goTo(p) {
    if (p === 'database' && user?.role !== 'admin') { goTo('home'); return; }
    if ((p === 'dashboard' || p === 'health' || p === 'consult') && !user) {
      setModal('login'); return;
    }
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // After login, redirect to dashboard
  function afterLogin() {
    setModal(null);
    goTo(user?.role === 'admin' ? 'database' : 'dashboard');
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff5f8' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '.5rem' }}>🌸</div>
          <p style={{ color: '#d63f6e', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Loading...</p>
        </div>
      </div>
    );
  }

  const pages = {
    home:      <HomePage goTo={goTo} openModal={setModal} />,
    why:       <WhyPage goTo={goTo} openModal={setModal} />,
    symptoms:  <SymptomsPage goTo={goTo} />,
    exercises: <ExercisesPage goTo={goTo} openModal={setModal} />,
    doctors:   <DoctorsPage goTo={goTo} openModal={setModal} />,
    dashboard: <DashboardPage goTo={goTo} openModal={setModal} />,
    database:  <DatabasePage goTo={goTo} />,
    contact:   <ContactPage goTo={goTo} />,
  };

  return (
    <>
      <Header page={page} goTo={goTo} openModal={setModal} onLogout={logout} />
      <main>{pages[page] || pages.home}</main>
      <footer style={{ background: '#1c0a14', color: 'rgba(255,255,255,.55)', textAlign: 'center', padding: '2rem', fontSize: '.85rem' }}>
        <p>&copy; 2025 <strong style={{ color: '#d63f6e' }}>Aarogyashree</strong>. Made with 🌸 for every woman's health journey.</p>
        <p style={{ marginTop: '.3rem', fontSize: '.75rem', opacity: .4 }}>This platform provides informational content and is not a substitute for professional medical advice.</p>
      </footer>

      {modal === 'login'    && <LoginModal    onClose={() => setModal(null)} onSuccess={afterLogin} openRegister={() => setModal('register')} />}
      {modal === 'register' && <RegisterModal onClose={() => setModal(null)} onSuccess={afterLogin} openLogin={() => setModal('login')} />}
      {modal === 'health'   && <HealthModal   onClose={() => setModal(null)} />}
      {modal === 'consult'  && <ConsultModal  onClose={() => setModal(null)} />}
      {modal === 'ai'       && <AIModal       onClose={() => setModal(null)} />}

      <Chatbot />
    </>
  );
}
