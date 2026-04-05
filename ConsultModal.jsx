// frontend/src/components/ConsultModal.jsx
import { useState, useEffect } from 'react';
import { consultsAPI, doctorsAPI } from '../api/client';

export default function ConsultModal({ onClose, preselectedDoctorId }) {
  const [doctors, setDoctors]   = useState([]);
  const [form, setForm]         = useState({
    doctor_id: preselectedDoctorId || '',
    consult_type: 'Video Call',
    consult_date: '',
    consult_time: '9:00 AM',
    complaint: '',
  });
  const [msg, setMsg]     = useState({ text:'', type:'' });
  const [loading, setLoading] = useState(false);

  const today   = new Date().toISOString().split('T')[0];
  const maxDate = new Date(Date.now() + 90*24*60*60*1000).toISOString().split('T')[0];
  const slots   = ['9:00 AM','10:00 AM','11:00 AM','2:00 PM','3:00 PM','5:00 PM'];

  useEffect(() => {
    doctorsAPI.getAll({ online: true })
      .then(r => setDoctors(r.data))
      .catch(() => {});
  }, []);

  function set(k,v){ setForm(f=>({...f,[k]:v})); }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.doctor_id) { setMsg({ text:'Please select a doctor.', type:'err' }); return; }
    if (!form.consult_date) { setMsg({ text:'Please select a date.', type:'err' }); return; }
    setLoading(true);
    try {
      await consultsAPI.book(form);
      setMsg({ text:'✓ Consultation booked! You will receive a confirmation shortly.', type:'ok' });
      setTimeout(onClose, 1800);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Booking failed. Please try again.', type:'err' });
    } finally { setLoading(false); }
  }

  return (
    <div className="modal open">
      <div className="modal-box wide">
        <button className="close-btn" onClick={onClose}>✕</button>
        <h3 className="m-title">Book a Consultation 👩‍⚕️</h3>
        {msg.text && <div className={`alert ${msg.type} show`}>{msg.text}</div>}
        <form onSubmit={handleSubmit}>
          <div className="fg"><label>Doctor</label>
            <select value={form.doctor_id} onChange={e=>set('doctor_id',e.target.value)} required>
              <option value="">Select a doctor</option>
              {doctors.map(d=>(
                <option key={d.id} value={d.id}>{d.name} — {d.specialization} (₹{Number(d.consultation_fee).toLocaleString('en-IN')})</option>
              ))}
            </select>
          </div>
          <div className="fg"><label>Consultation Type</label>
            <div className="ct-btns">
              {['📹 Video Call','📞 Phone Call','🏥 In-Clinic'].map(t=>{
                const v = t.split(' ').slice(1).join(' ');
                return <button key={t} type="button" className={`ct-btn${form.consult_type===v?' on':''}`} onClick={()=>set('consult_type',v)}>{t}</button>;
              })}
            </div>
          </div>
          <div className="f2">
            <div className="fg"><label>Preferred Date</label>
              <input type="date" required min={today} max={maxDate} value={form.consult_date} onChange={e=>set('consult_date',e.target.value)}/>
            </div>
            <div className="fg"><label>Time Slot</label>
              <div className="ts-g">
                {slots.map(s=><div key={s} className={`ts${form.consult_time===s?' on':''}`} onClick={()=>set('consult_time',s)}>{s}</div>)}
              </div>
            </div>
          </div>
          <div className="fg"><label>Chief Complaint</label>
            <textarea value={form.complaint} onChange={e=>set('complaint',e.target.value)} placeholder="Briefly describe your main concern..." maxLength="500"/>
          </div>
          <button type="submit" className="btn btn-rose btn-block" disabled={loading}>{loading?'Booking...':'Confirm Booking 🌸'}</button>
        </form>
      </div>
    </div>
  );
}
