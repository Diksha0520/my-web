// frontend/src/components/AIModal.jsx
import { useState } from 'react';
import { aiAPI } from '../api/client';

export default function AIModal({ onClose }) {
  const [context, setContext] = useState('');
  const [tab, setTab]         = useState('exercise'); // 'exercise' | 'diet'
  const [output, setOutput]   = useState('Your personalised plan will appear here...');
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    setOutput('⏳ Generating your personalised plan...');
    try {
      const fn = tab === 'exercise' ? aiAPI.exercisePlan : aiAPI.dietPlan;
      const res = await fn(context);
      setOutput(res.data.plan || res.data.reply || 'Could not generate plan. Please try again.');
    } catch (err) {
      setOutput(`⚠️ ${err.response?.data?.error || 'AI service unavailable. Please try again later.'}`);
    } finally { setLoading(false); }
  }

  return (
    <div className="modal open">
      <div className="modal-box wide">
        <button className="close-btn" onClick={onClose}>✕</button>
        <h3 className="m-title">AI Health Planner 🤖</h3>
        <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1rem' }}>
          {[['exercise','🏋️ Exercise Plan'],['diet','🥗 Diet Plan']].map(([k,l])=>(
            <button key={k} type="button"
              className={`btn btn-sm ${tab===k?'btn-rose':'btn-outline'}`}
              onClick={()=>{ setTab(k); setOutput('Your personalised plan will appear here...'); }}>
              {l}
            </button>
          ))}
        </div>
        <div style={{ background: 'var(--blush)', borderRadius: 14, padding: '1.3rem', minHeight: 180, color: 'var(--text)', fontSize: '.9rem', lineHeight: 1.7, whiteSpace: 'pre-wrap', maxHeight: 280, overflowY: 'auto' }}>
          {output}
        </div>
        <div style={{ marginTop: '1.2rem' }}>
          <div className="fg">
            <label>Describe your situation (optional)</label>
            <textarea
              value={context}
              onChange={e=>setContext(e.target.value)}
              placeholder="e.g. 28 year old, PCOS diagnosed, sedentary job, low energy, vegetarian..."
              maxLength="500"
            />
          </div>
          <button className="btn btn-teal btn-block" onClick={generate} disabled={loading}>
            {loading ? '⏳ Generating...' : '✨ Generate My Plan'}
          </button>
        </div>
        <p style={{ textAlign:'center', marginTop:'.7rem', color:'var(--muted)', fontSize:'.78rem' }}>
          AI plans are for general guidance only. Always consult your doctor before starting any new program.
        </p>
      </div>
    </div>
  );
}
