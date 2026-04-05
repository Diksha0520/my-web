// frontend/src/pages/DashboardPage.jsx
import { useState, useEffect } from 'react';
import { healthAPI, consultsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';

const fmtDate = iso => { try { return new Date(iso).toLocaleDateString('en-IN'); } catch { return iso; } };
const avg = (arr, k) => arr.length
  ? (arr.reduce((s,x)=>s+(parseFloat(x[k])||0),0)/arr.length).toFixed(1)
  : '—';

export default function DashboardPage({ goTo, openModal }) {
  const { user } = useAuth();
  const [health, setHealth]   = useState([]);
  const [consults, setConsults] = useState([]);
  const [loading, setLoading]  = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([healthAPI.getMy(), consultsAPI.getMy()])
      .then(([h, c]) => { setHealth(h.data); setConsults(c.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="page">
        <div className="sec" style={{ background: 'var(--blush)' }}>
          <div className="container">
            <div className="auth-gate">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔐</div>
              <h2 className="serif">Login to View Your <em style={{ color:'var(--rose)',fontStyle:'normal' }}>Dashboard</em></h2>
              <p style={{ color:'var(--muted)', marginBottom:'1.6rem' }}>Your personal health dashboard is waiting.</p>
              <div className="ag-btns">
                <button className="btn btn-rose btn-lg" onClick={()=>openModal('login')}>Login</button>
                <button className="btn btn-outline btn-lg" onClick={()=>openModal('register')}>Create Account</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const recent30 = health.slice(0, 30);

  return (
    <div className="page">
      <div className="pg-hero">
        <div className="pg-hero-c">
          <p className="breadcrumb"><span onClick={()=>goTo('home')}>Home</span> › Dashboard</p>
          <h1>My <em>Dashboard</em></h1>
        </div>
      </div>
      <section className="sec" style={{ background:'var(--blush)' }}>
        <div className="container">
          {loading ? (
            <p style={{ textAlign:'center', padding:'2rem', color:'var(--muted)' }}>Loading your data...</p>
          ) : (
            <>
              <div className="dash-g">
                {[
                  ['📊 Health Entries', recent30.length, 'last 30 days'],
                  ['💧 Avg Water', avg(recent30,'water_glasses'), 'glasses/day'],
                  ['😴 Avg Sleep', avg(recent30,'sleep_hours'), 'hours/night'],
                  ['⚡ Avg Energy', avg(recent30,'energy_level'), 'out of 10'],
                  ['🏥 Consultations', consults.length, 'booked total'],
                ].map(([h,v,l]) => (
                  <div key={h} className="dash-card">
                    <h4>{h}</h4>
                    <div className="dash-val">{v}</div>
                    <div className="dash-lbl">{l}</div>
                  </div>
                ))}
              </div>

              <div className="dash-acts">
                <button className="btn btn-rose btn-lg" onClick={()=>openModal('health')}>📝 Log Today's Health</button>
                <button className="btn btn-gold btn-lg" onClick={()=>openModal('consult')}>👩‍⚕️ Book Consultation</button>
                <button className="btn btn-teal btn-lg" onClick={()=>openModal('ai')}>🤖 AI Health Plan</button>
              </div>

              <div className="hist-wrap">
                <h3>📋 Health Log History</h3>
                {health.length === 0 ? (
                  <p style={{ textAlign:'center', padding:'2rem', color:'var(--muted)' }}>No health entries yet. Start logging today!</p>
                ) : (
                  <table>
                    <thead><tr><th>Date</th><th>Weight</th><th>Water</th><th>Sleep</th><th>Energy</th><th>Mood</th><th>Notes</th></tr></thead>
                    <tbody>
                      {health.map(h => (
                        <tr key={h.id}>
                          <td>{fmtDate(h.log_date)}</td>
                          <td>{h.weight_kg ? h.weight_kg+' kg' : '—'}</td>
                          <td>{h.water_glasses ? h.water_glasses+' 💧' : '—'}</td>
                          <td>{h.sleep_hours ? h.sleep_hours+' h' : '—'}</td>
                          <td>{h.energy_level ? h.energy_level+'/10' : '—'}</td>
                          <td>{h.mood || '—'}</td>
                          <td style={{ maxWidth:120, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                            {(h.notes || '—').substring(0,40)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="hist-wrap">
                <h3>🏥 My Consultations</h3>
                {consults.length === 0 ? (
                  <p style={{ textAlign:'center', padding:'2rem', color:'var(--muted)' }}>No consultations booked yet.</p>
                ) : (
                  <table>
                    <thead><tr><th>Doctor</th><th>Date</th><th>Type</th><th>Status</th></tr></thead>
                    <tbody>
                      {consults.map(c => (
                        <tr key={c.id}>
                          <td>{c.doctor_name}</td>
                          <td>{fmtDate(c.consult_date)} {c.consult_time}</td>
                          <td>{c.consult_type}</td>
                          <td><span className={`pill ${c.status==='Confirmed'?'pill-g':c.status==='Cancelled'?'pill-r':'pill-y'}`}>{c.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
