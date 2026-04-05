// frontend/src/pages/DatabasePage.jsx
import { useState, useEffect } from 'react';
import { adminAPI, doctorsAPI, healthAPI, consultsAPI, contactsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';

const fmtDate = iso => { try { return new Date(iso).toLocaleDateString('en-IN'); } catch { return iso||'—'; } };
const maskEmail = e => { if(!e) return '—'; const [l,d]=e.split('@'); return l.slice(0,2)+'***@'+d; };

export default function DatabasePage({ goTo }) {
  const { user, isAdmin } = useAuth();
  const [tab, setTab]       = useState('users');
  const [stats, setStats]   = useState({});
  const [users, setUsers]   = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [health, setHealth]   = useState([]);
  const [consults, setConsults] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [verifyModal, setVerifyModal] = useState(null); // doctor id
  const [verifyQuery, setVerifyQuery] = useState('');
  const [verifyResult, setVerifyResult] = useState('');
  const [addDocModal, setAddDocModal] = useState(false);
  const [newDoc, setNewDoc] = useState({ name:'',specialization:'',qualification:'',hospital:'',city:'',languages:'Hindi, English',experience_yrs:0,consultation_fee:0,avatar_emoji:'👩‍⚕️',available_online:true,clinic_days:'Mon–Fri',bio:'' });

  useEffect(() => {
    if (!isAdmin) return;
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    try {
      const [s, u, d, h, c, m] = await Promise.all([
        adminAPI.stats(), adminAPI.users(), doctorsAPI.getAll({}),
        healthAPI.adminAll(), consultsAPI.adminAll(), contactsAPI.adminAll(),
      ]);
      setStats(s.data); setUsers(u.data); setDoctors(d.data);
      setHealth(h.data); setConsults(c.data); setContacts(m.data);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function verifyDoctor(id) {
    if (!verifyQuery.trim()) { setVerifyResult('Please enter a search query.'); return; }
    setVerifyResult('Searching Google Places...');
    try {
      const res = await doctorsAPI.verifyGoogle(id, verifyQuery);
      const g = res.data.google_data;
      setVerifyResult(`✅ VERIFIED!\nName: ${g.name}\nAddress: ${g.address}\nRating: ${g.rating} (${g.reviews} reviews)\nPhone: ${g.phone||'—'}\nWebsite: ${g.website||'—'}\nMaps: ${g.maps_url}`);
      loadAll();
    } catch (err) {
      setVerifyResult('❌ ' + (err.response?.data?.error || 'Verification failed.'));
    }
  }

  async function toggleDoc(id) {
    const d = doctors.find(x=>x.id===id);
    if (!d) return;
    await doctorsAPI.update(id, { is_active: !d.is_active });
    loadAll();
  }

  async function deleteDoc(id) {
    if (!window.confirm('Delete this doctor?')) return;
    await doctorsAPI.delete(id); loadAll();
  }

  async function deleteUser(id) {
    if (!window.confirm('Delete this user?')) return;
    await adminAPI.deleteUser(id); loadAll();
  }

  async function deleteConsult(id) {
    if (!window.confirm('Delete this consultation?')) return;
    await consultsAPI.delete(id); loadAll();
  }

  async function updateConsultStatus(id, status) {
    await consultsAPI.updateStatus(id, status); loadAll();
  }

  async function deleteContact(id) {
    if (!window.confirm('Delete this message?')) return;
    await contactsAPI.delete(id); loadAll();
  }

  async function addDoctor(e) {
    e.preventDefault();
    try {
      await doctorsAPI.add(newDoc);
      setAddDocModal(false);
      loadAll();
    } catch (err) { alert(err.response?.data?.error || 'Failed to add doctor'); }
  }

  if (!isAdmin) {
    return (
      <div className="page">
        <div style={{ minHeight:'60vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'1rem' }}>
          <div style={{ fontSize:'3rem' }}>🔐</div>
          <p style={{ color:'var(--muted)' }}>Admin access only.</p>
          <button className="btn btn-rose" onClick={()=>goTo('home')}>Go Home</button>
        </div>
      </div>
    );
  }

  const dbTabs = [['users','👥 Users'],['doctors','👩‍⚕️ Doctors'],['health','📊 Health'],['consults','🏥 Consults'],['contacts','📧 Messages']];

  return (
    <div className="page">
      <div className="pg-hero"><div className="pg-hero-c">
        <p className="breadcrumb"><span onClick={()=>goTo('home')}>Home</span> › Admin</p>
        <h1>Database <em>Admin Panel</em></h1>
      </div></div>
      <div className="db-wrap">
        <div className="container">
          {/* Stats */}
          <div className="db-stats">
            {[['👥',stats.users,'Users'],['👩‍⚕️',stats.doctors,'Doctors'],['📊',stats.health,'Logs'],['🏥',stats.consults,'Consults'],['📧',stats.contacts,'Messages']].map(([i,v,l])=>(
              <div key={l} className="db-stat"><div className="db-sv">{v||0}</div><div className="db-sl">{i} {l}</div></div>
            ))}
          </div>

          {/* Tabs */}
          <div className="db-tabs">
            {dbTabs.map(([k,l])=><button key={k} className={`dbt${tab===k?' active':''}`} onClick={()=>setTab(k)}>{l}</button>)}
          </div>

          {loading ? <p style={{color:'rgba(255,255,255,.4)',padding:'2rem'}}>Loading...</p> : (<>

          {/* USERS */}
          {tab==='users' && (
            <div className="db-table-wrap">
              <h3>users <span className="cb">{users.length}</span></h3>
              <div className="db-meta">Emails masked. Passwords stored as bcrypt hashes — never shown.</div>
              <table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Age</th><th>Role</th><th>Registered</th><th>Action</th></tr></thead>
              <tbody>{users.length===0?<tr><td colSpan="7" className="empty-td">No users yet.</td></tr>:users.map(u=>(
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td><span className="masked">{maskEmail(u.email)}</span></td>
                  <td><span className="masked">{u.phone||'—'}</span></td>
                  <td>{u.age||'—'}</td>
                  <td><span className={`pill ${u.role==='admin'?'pill-rose':'pill-g'}`}>{u.role}</span></td>
                  <td>{fmtDate(u.registered_at)}</td>
                  <td>{u.role!=='admin'&&<button className="del-btn" onClick={()=>deleteUser(u.id)}>Delete</button>}</td>
                </tr>
              ))}</tbody></table>
            </div>
          )}

          {/* DOCTORS */}
          {tab==='doctors' && (
            <div className="db-table-wrap">
              <h3>doctors <span className="cb">{doctors.length}</span></h3>
              <div style={{marginBottom:'1rem',display:'flex',gap:'.7rem',flexWrap:'wrap'}}>
                <button className="btn btn-teal btn-sm" onClick={()=>setAddDocModal(true)}>+ Add Doctor</button>
                <p style={{color:'rgba(255,255,255,.35)',fontSize:'.75rem',alignSelf:'center'}}>Click "Verify Google" to validate doctor existence via Google Places API</p>
              </div>
              <table><thead><tr><th>Name</th><th>Specialization</th><th>City</th><th>Fee</th><th>Rating</th><th>Online</th><th>Verified</th><th>Active</th><th>Actions</th></tr></thead>
              <tbody>{doctors.map(d=>(
                <tr key={d.id}>
                  <td>{d.avatar_emoji} {d.name}</td>
                  <td>{d.specialization}</td><td>{d.city}</td>
                  <td>₹{Number(d.consultation_fee).toLocaleString('en-IN')}</td>
                  <td>⭐ {d.rating}</td>
                  <td><span className={`pill ${d.available_online?'pill-g':'pill-r'}`}>{d.available_online?'Yes':'No'}</span></td>
                  <td>{d.google_verified?<span className="pill pill-g">✓ Google</span>:<span className="pill pill-y">Unverified</span>}</td>
                  <td><span className={`pill ${d.is_active?'pill-g':'pill-r'}`}>{d.is_active?'Active':'Off'}</span></td>
                  <td style={{whiteSpace:'nowrap'}}>
                    <button className="edit-btn" onClick={()=>{ setVerifyModal(d.id); setVerifyQuery(`${d.name} ${d.hospital} ${d.city}`); setVerifyResult(''); }}>Verify Google</button>
                    <button className="edit-btn" onClick={()=>toggleDoc(d.id)}>{d.is_active?'Deactivate':'Activate'}</button>
                    <button className="del-btn" onClick={()=>deleteDoc(d.id)}>Delete</button>
                  </td>
                </tr>
              ))}</tbody></table>
            </div>
          )}

          {/* HEALTH LOGS */}
          {tab==='health' && (
            <div className="db-table-wrap">
              <h3>health_logs <span className="cb">{health.length}</span></h3>
              <table><thead><tr><th>Patient</th><th>Date</th><th>Weight</th><th>Water</th><th>Sleep</th><th>Energy</th><th>Mood</th></tr></thead>
              <tbody>{health.length===0?<tr><td colSpan="7" className="empty-td">No logs yet.</td></tr>:health.map(h=>(
                <tr key={h.id}><td>{h.user_name}</td><td>{fmtDate(h.log_date)}</td><td>{h.weight_kg||'—'}</td><td>{h.water_glasses||'—'}</td><td>{h.sleep_hours||'—'}</td><td>{h.energy_level||'—'}</td><td>{h.mood||'—'}</td></tr>
              ))}</tbody></table>
            </div>
          )}

          {/* CONSULTATIONS */}
          {tab==='consults' && (
            <div className="db-table-wrap">
              <h3>consultations <span className="cb">{consults.length}</span></h3>
              <table><thead><tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Type</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>{consults.length===0?<tr><td colSpan="6" className="empty-td">No consultations yet.</td></tr>:consults.map(c=>(
                <tr key={c.id}>
                  <td>{c.patient_name}</td><td>{c.doctor_name}</td>
                  <td>{fmtDate(c.consult_date)} {c.consult_time}</td><td>{c.consult_type}</td>
                  <td>
                    <select className="status-sel" defaultValue={c.status} onChange={e=>updateConsultStatus(c.id,e.target.value)}>
                      {['Pending','Confirmed','Completed','Cancelled'].map(s=><option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td><button className="del-btn" onClick={()=>deleteConsult(c.id)}>Delete</button></td>
                </tr>
              ))}</tbody></table>
            </div>
          )}

          {/* CONTACTS */}
          {tab==='contacts' && (
            <div className="db-table-wrap">
              <h3>contact_messages <span className="cb">{contacts.length}</span></h3>
              <table><thead><tr><th>Name</th><th>Email</th><th>Topic</th><th>Message</th><th>Date</th><th>Action</th></tr></thead>
              <tbody>{contacts.length===0?<tr><td colSpan="6" className="empty-td">No messages yet.</td></tr>:contacts.map(c=>(
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td><span className="masked">{maskEmail(c.email)}</span></td>
                  <td>{c.topic||'—'}</td>
                  <td style={{maxWidth:120,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{c.message||'—'}</td>
                  <td>{fmtDate(c.created_at)}</td>
                  <td><button className="del-btn" onClick={()=>deleteContact(c.id)}>Delete</button></td>
                </tr>
              ))}</tbody></table>
            </div>
          )}
          </>)}

          {/* Google Verify Modal */}
          {verifyModal && (
            <div className="modal open">
              <div className="modal-box dark">
                <button className="close-btn" onClick={()=>setVerifyModal(null)}>✕</button>
                <h3 className="m-title">🔍 Verify via Google Places</h3>
                <p style={{color:'rgba(255,255,255,.5)',fontSize:'.82rem',marginBottom:'1rem'}}>This searches Google Places to confirm the doctor/hospital exists in the real world.</p>
                <div className="fg">
                  <label>Search Query</label>
                  <input type="text" value={verifyQuery} onChange={e=>setVerifyQuery(e.target.value)} placeholder="Dr. Name Hospital City"/>
                </div>
                <button className="btn btn-teal btn-block" onClick={()=>verifyDoctor(verifyModal)}>Search Google Places</button>
                {verifyResult && (
                  <div style={{marginTop:'1rem',background:'#0a1018',borderRadius:10,padding:'1rem',color:'#2ec8b0',fontFamily:'monospace',fontSize:'.8rem',whiteSpace:'pre-wrap',maxHeight:220,overflowY:'auto'}}>
                    {verifyResult}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Add Doctor Modal */}
          {addDocModal && (
            <div className="modal open">
              <div className="modal-box wide dark">
                <button className="close-btn" onClick={()=>setAddDocModal(false)}>✕</button>
                <h3 className="m-title">Add New Doctor ➕</h3>
                <form onSubmit={addDoctor}>
                  <div className="f2">
                    <div className="fg"><label>Full Name *</label><input required value={newDoc.name} onChange={e=>setNewDoc(n=>({...n,name:e.target.value}))} placeholder="Dr. Full Name" maxLength="150"/></div>
                    <div className="fg"><label>Specialization</label><input value={newDoc.specialization} onChange={e=>setNewDoc(n=>({...n,specialization:e.target.value}))} placeholder="e.g. Gynecologist" maxLength="150"/></div>
                  </div>
                  <div className="f2">
                    <div className="fg"><label>Qualification</label><input value={newDoc.qualification} onChange={e=>setNewDoc(n=>({...n,qualification:e.target.value}))} placeholder="MBBS, MD" maxLength="200"/></div>
                    <div className="fg"><label>Hospital</label><input value={newDoc.hospital} onChange={e=>setNewDoc(n=>({...n,hospital:e.target.value}))} placeholder="Hospital name" maxLength="200"/></div>
                  </div>
                  <div className="f2">
                    <div className="fg"><label>City</label><input value={newDoc.city} onChange={e=>setNewDoc(n=>({...n,city:e.target.value}))} placeholder="City" maxLength="80"/></div>
                    <div className="fg"><label>Languages</label><input value={newDoc.languages} onChange={e=>setNewDoc(n=>({...n,languages:e.target.value}))} maxLength="150"/></div>
                  </div>
                  <div className="f2">
                    <div className="fg"><label>Experience (yrs)</label><input type="number" min="0" max="60" value={newDoc.experience_yrs} onChange={e=>setNewDoc(n=>({...n,experience_yrs:e.target.value}))}/></div>
                    <div className="fg"><label>Fee (₹)</label><input type="number" min="0" max="50000" value={newDoc.consultation_fee} onChange={e=>setNewDoc(n=>({...n,consultation_fee:e.target.value}))}/></div>
                  </div>
                  <div className="fg"><label style={{display:'flex',alignItems:'center',gap:'.65rem',cursor:'pointer'}}><input type="checkbox" checked={newDoc.available_online} onChange={e=>setNewDoc(n=>({...n,available_online:e.target.checked}))} style={{width:'auto'}}/> Available Online</label></div>
                  <button type="submit" className="btn btn-teal btn-block">Add Doctor</button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
