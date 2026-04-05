// frontend/src/pages/ExercisesPage.jsx
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function ExercisesPage({ goTo, openModal }) {
  const { user } = useAuth();
  const [tab, setTab] = useState('all');
  const exercises = [
    {c:'yoga',e:'🧘‍♀️',h:'Supta Baddha Konasana',p:'Reclined butterfly pose — opens hips, stimulates ovaries.',dur:'15 min/day',lvl:'Beginner'},
    {c:'yoga',e:'🙆‍♀️',h:'Viparita Karani',p:'Legs-up-the-wall — reduces cortisol and relieves fatigue.',dur:'10 min/day',lvl:'Beginner'},
    {c:'yoga',e:'🐍',h:'Bhujangasana (Cobra Pose)',p:'Stimulates adrenal glands and regulates menstrual cycle.',dur:'5 min/day',lvl:'Beginner'},
    {c:'cardio',e:'🚶‍♀️',h:'Brisk Walking',p:'30 minutes daily improves insulin sensitivity by up to 20%.',dur:'30 min/day',lvl:'All Levels'},
    {c:'cardio',e:'🚴‍♀️',h:'Cycling',p:'Low-impact cardio that burns fat without spiking cortisol.',dur:'20–40 min',lvl:'Intermediate'},
    {c:'cardio',e:'🏊‍♀️',h:'Swimming',p:'Full-body low-impact exercise that reduces cortisol.',dur:'30 min/day',lvl:'All Levels'},
    {c:'strength',e:'🏋️‍♀️',h:'Resistance Training',p:'Builds lean muscle, improves glucose uptake. 2–3x/week reduces androgens.',dur:'3x/week',lvl:'Intermediate'},
    {c:'strength',e:'🤸‍♀️',h:'Pilates Core Work',p:'Strengthens pelvic floor, reduces insulin resistance.',dur:'3x/week',lvl:'All Levels'},
    {c:'mind',e:'🌬️',h:'Pranayama Breathing',p:'Anulom-vilom reduces cortisol and anxiety.',dur:'10 min/day',lvl:'Beginner'},
    {c:'mind',e:'🧠',h:'Guided Meditation',p:'Daily meditation lowers cortisol and improves hormonal balance.',dur:'10 min/day',lvl:'Beginner'},
  ];
  const visible = exercises.filter(e => tab==='all' || e.c===tab);
  return (
    <div className="page">
      <div className="pg-hero"><div className="pg-hero-c">
        <p className="breadcrumb"><span onClick={()=>goTo('home')}>Home</span> › Exercises</p>
        <h1>Move & <em>Heal</em></h1>
        <p>Evidence-based exercises that help regulate hormones, manage weight, and boost mood.</p>
      </div></div>
      <div className="ex-wrap">
        <div className="container">
          <span className="sec-eyebrow" style={{color:'var(--teal)'}}>Move & Heal</span>
          <h2 className="sec-title" style={{color:'#fff'}}>Exercises for <em style={{color:'#2ec8b0',fontStyle:'normal'}}>PCOS Warriors</em></h2>
          <div className="ex-tabs">
            {[['all','All Exercises'],['yoga','🧘 Yoga'],['cardio','🏃 Cardio'],['strength','💪 Strength'],['mind','🧠 Mindfulness']].map(([k,l])=>(
              <button key={k} className={`ex-tab${tab===k?' active':''}`} onClick={()=>setTab(k)}>{l}</button>
            ))}
          </div>
          <div className="ex-g">
            {visible.map(e=>(
              <div key={e.h} className="ex-card">
                <div className="ex-em">{e.e}</div>
                <h4>{e.h}</h4><p>{e.p}</p>
                <div className="ex-meta">
                  <span className="eb eb-t">{e.c}</span>
                  <span className="eb eb-g">{e.dur}</span>
                  <span className="eb eb-t">{e.lvl}</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{textAlign:'center',marginTop:'2.4rem'}}>
            <button className="btn btn-teal btn-lg" onClick={()=>{ if(!user){openModal('login');return;} openModal('ai'); }}>
              🤖 Get AI-Personalised Exercise Plan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
