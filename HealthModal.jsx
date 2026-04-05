// frontend/src/components/HealthModal.jsx
import { useState } from 'react';
import { healthAPI } from '../api/client';

export default function HealthModal({ onClose }) {
  const [form, setForm] = useState({ weight_kg:'', water_glasses:'', sleep_hours:'', energy_level:'', cycle_day:'', mood:'', notes:'' });
  const [msg, setMsg]   = useState({ text:'', type:'' });
  const [loading, setLoading] = useState(false);

  function set(k,v){ setForm(f=>({...f,[k]:v})); }

  async function handleSubmit(e) {
    e.preventDefault(); setLoading(true);
    try {
      const payload = {};
      if (form.weight_kg)    payload.weight_kg    = parseFloat(form.weight_kg);
      if (form.water_glasses) payload.water_glasses = parseInt(form.water_glasses);
      if (form.sleep_hours)  payload.sleep_hours  = parseFloat(form.sleep_hours);
      if (form.energy_level) payload.energy_level = parseInt(form.energy_level);
      if (form.cycle_day)    payload.cycle_day    = parseInt(form.cycle_day);
      if (form.mood)         payload.mood         = form.mood;
      if (form.notes)        payload.notes        = form.notes;
      await healthAPI.log(payload);
      setMsg({ text:'✓ Health data saved!', type:'ok' });
      setTimeout(onClose, 1200);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to save. Please try again.', type:'err' });
    } finally { setLoading(false); }
  }

  return (
    <div className="modal open">
      <div className="modal-box">
        <button className="close-btn" onClick={onClose}>✕</button>
        <h3 className="m-title">Log Today's Health 📊</h3>
        {msg.text && <div className={`alert ${msg.type} show`}>{msg.text}</div>}
        <form onSubmit={handleSubmit}>
          <div className="f2">
            <div className="fg"><label>Weight (kg)</label><input type="number" step="0.1" min="20" max="500" value={form.weight_kg} onChange={e=>set('weight_kg',e.target.value)} placeholder="e.g. 62.5"/></div>
            <div className="fg"><label>Water (glasses)</label><input type="number" min="0" max="30" value={form.water_glasses} onChange={e=>set('water_glasses',e.target.value)} placeholder="e.g. 8"/></div>
          </div>
          <div className="f2">
            <div className="fg"><label>Sleep (hours)</label><input type="number" step="0.5" min="0" max="24" value={form.sleep_hours} onChange={e=>set('sleep_hours',e.target.value)} placeholder="e.g. 7.5"/></div>
            <div className="fg"><label>Energy (0–10)</label><input type="number" min="0" max="10" value={form.energy_level} onChange={e=>set('energy_level',e.target.value)} placeholder="e.g. 7"/></div>
          </div>
          <div className="fg"><label>Cycle Day</label><input type="number" min="1" max="40" value={form.cycle_day} onChange={e=>set('cycle_day',e.target.value)} placeholder="Day of cycle (optional)"/></div>
          <div className="fg"><label>Mood</label>
            <select value={form.mood} onChange={e=>set('mood',e.target.value)}>
              <option value="">Select mood</option>
              {['😊 Happy','😐 Neutral','😔 Sad','😤 Irritable','😴 Fatigued'].map(m=><option key={m}>{m}</option>)}
            </select>
          </div>
          <div className="fg"><label>Notes</label><textarea value={form.notes} onChange={e=>set('notes',e.target.value)} placeholder="Symptoms, observations..." maxLength="500"/></div>
          <button type="submit" className="btn btn-rose btn-block" disabled={loading}>{loading?'Saving...':'Save Health Data'}</button>
        </form>
      </div>
    </div>
  );
}
