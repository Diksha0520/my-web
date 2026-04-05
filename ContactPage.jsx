// frontend/src/pages/ContactPage.jsx
import { useState } from 'react';
import { contactsAPI } from '../api/client';

export default function ContactPage({ goTo }) {
  const [form, setForm] = useState({ name:'', email:'', phone:'', topic:'', message:'' });
  const [msg, setMsg]   = useState({ text:'', type:'' });
  const [loading, setLoading] = useState(false);

  function set(k,v){ setForm(f=>({...f,[k]:v})); }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true); setMsg({ text:'', type:'' });
    try {
      const res = await contactsAPI.send(form);
      setMsg({ text: res.data.message, type:'ok' });
      setForm({ name:'', email:'', phone:'', topic:'', message:'' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to send. Please try again.', type:'err' });
    } finally { setLoading(false); }
  }

  return (
    <div className="page">
      <div className="pg-hero">
        <div className="pg-hero-c">
          <p className="breadcrumb"><span onClick={()=>goTo('home')}>Home</span> › Contact</p>
          <h1>Get Started <em>Today</em></h1>
          <p>Have questions? We're here for you.</p>
        </div>
      </div>
      <section className="sec">
        <div className="container">
          <div className="con-grid">
            <div>
              <span className="sec-eyebrow">Reach Out</span>
              <h2 className="sec-title">We're Here <em>For You</em></h2>
              <p style={{ color:'var(--muted)', lineHeight:1.72, marginBottom:'1.7rem', fontSize:'.92rem' }}>
                Have questions? We're here for you — every step of the journey.
              </p>
              <div className="ci-list">
                {[
                  ['📍','Our Offices','Delhi • Mumbai • Bengaluru • Pune'],
                  ['📞','Helpline','1800-AAROGY (24/7 Women\'s Helpline)'],
                  ['✉️','Email Support','care@aarogyashree.in'],
                  ['⏰','Response Time','Within 4 hours during business days'],
                  ['💬','AI Chat','Available 24/7 via the chatbot on this page'],
                ].map(([i,h,p]) => (
                  <div key={h} className="ci-item">
                    <div className="ci-ico">{i}</div>
                    <div><h4>{h}</h4><p>{p}</p></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="cf-wrap">
              <h3>Send a Message 🌸</h3>
              {msg.text && <div className={`alert ${msg.type} show`}>{msg.text}</div>}
              <form onSubmit={handleSubmit}>
                <div className="f2">
                  <div className="fg"><label>Full Name *</label><input type="text" required value={form.name} onChange={e=>set('name',e.target.value)} placeholder="Your name" maxLength="100"/></div>
                  <div className="fg"><label>Email *</label><input type="email" required value={form.email} onChange={e=>set('email',e.target.value)} placeholder="your@email.com" maxLength="150"/></div>
                </div>
                <div className="fg"><label>Phone</label><input type="tel" value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="+91 00000 00000" maxLength="20"/></div>
                <div className="fg"><label>How can we help?</label>
                  <select value={form.topic} onChange={e=>set('topic',e.target.value)}>
                    <option value="">Select a topic</option>
                    {['Book a Consultation','PCOS Information','Diet & Nutrition','Technical Support','Other'].map(t=><option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="fg"><label>Message</label><textarea value={form.message} onChange={e=>set('message',e.target.value)} placeholder="Tell us more..." maxLength="2000"/></div>
                <button type="submit" className="btn btn-rose btn-block" disabled={loading}>{loading?'Sending...':'Send Message 🌸'}</button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
