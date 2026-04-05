// frontend/src/pages/DoctorsPage.jsx
import { useState, useEffect } from 'react';
import { doctorsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DoctorsPage({ goTo, openModal }) {
  const { user } = useAuth();
  const [doctors, setDoctors]   = useState([]);
  const [filter, setFilter]     = useState('all');
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    doctorsAPI.getAll({ city: filter })
      .then(r => setDoctors(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  const filters = [['all','All'],['Delhi','Delhi'],['Mumbai','Mumbai'],['Bengaluru','Bengaluru'],['Pune','Pune'],['online','Online']];

  function bookDoc(doctorId) {
    if (!user) { openModal('login'); return; }
    openModal('consult');
  }

  return (
    <div className="page">
      <div className="pg-hero">
        <div className="pg-hero-c">
          <p className="breadcrumb"><span onClick={()=>goTo('home')}>Home</span> › Doctors</p>
          <h1>Meet Our <em>Specialist Doctors</em></h1>
          <p>Board-certified specialists with deep expertise in PCOD, PCOS, and women's hormonal health.</p>
        </div>
      </div>
      <section className="sec">
        <div className="container">
          <div className="filter-bar">
            {filters.map(([k,l]) => (
              <button key={k} className={`fb${filter===k?' active':''}`} onClick={()=>{ setFilter(k); setLoading(true); }}>
                {k==='online'?'🟢 ':''}{l}
              </button>
            ))}
          </div>
          {loading ? (
            <p style={{ textAlign:'center', padding:'3rem', color:'var(--muted)' }}>Loading doctors...</p>
          ) : (
            <div className="doc-g">
              {doctors.length === 0 ? (
                <p style={{ color:'var(--muted)', padding:'2rem' }}>No doctors found for this filter.</p>
              ) : doctors.map(d => (
                <div key={d.id} className="doc-card">
                  <div className="doc-hdr">
                    <div className="doc-av">{d.avatar_emoji}</div>
                    <div className="doc-name">{d.name}</div>
                    <div className="doc-spec">{d.specialization}</div>
                    <div className="doc-rating">⭐ {d.rating}</div>
                    {d.google_verified && (
                      <div style={{ position:'absolute', top:'.5rem', left:'.85rem', background:'rgba(5,150,105,.85)', color:'#fff', padding:'.15rem .5rem', borderRadius:99, fontSize:'.68rem', fontWeight:700 }}>
                        ✓ Google Verified
                      </div>
                    )}
                  </div>
                  <div className="doc-body">
                    <div className="doc-info">
                      <div className="doc-inf"><span>🏥</span><span>{d.hospital}, {d.city}</span></div>
                      <div className="doc-inf"><span>🎓</span><span>{d.qualification} — {d.experience_yrs} yrs exp.</span></div>
                      <div className="doc-inf"><span>🗣️</span><span>{d.languages}</span></div>
                      <div className="doc-inf"><span>💰</span><span>₹{Number(d.consultation_fee).toLocaleString('en-IN')} / consultation</span></div>
                      <div className="doc-inf"><span>👥</span><span>{d.total_reviews} reviews</span></div>
                    </div>
                    <div className="avail">
                      <span className={`ab ${d.available_online?'ab-on':'ab-bz'}`}>
                        {d.available_online?'🟢 Available Online':'🔴 Online Unavailable'}
                      </span>
                      <span className="ab ab-cl">🏥 {d.clinic_days}</span>
                    </div>
                    {d.google_maps_url && (
                      <a href={d.google_maps_url} target="_blank" rel="noopener noreferrer"
                        style={{ display:'block', textAlign:'center', fontSize:'.76rem', color:'var(--teal)', marginBottom:'.75rem' }}>
                        📍 View on Google Maps
                      </a>
                    )}
                    <button
                      className={`doc-btn ${d.available_online?'doc-btn-rose':'doc-btn-ghost'}`}
                      onClick={()=>bookDoc(d.id)}>
                      {d.available_online?'Book Consultation':'Book for Later'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
