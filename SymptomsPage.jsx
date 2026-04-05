// frontend/src/pages/SymptomsPage.jsx
import { useState } from 'react';
export default function SymptomsPage({ goTo }) {
  const [checked, setChecked] = useState({});
  const [score, setScore]     = useState(null);
  const items=[{k:'irr',i:'🔄',l:'Irregular periods'},{k:'wt',i:'⚖️',l:'Weight gain'},{k:'hair',i:'💇‍♀️',l:'Excess hair'},{k:'acne',i:'🌟',l:'Acne / oily skin'},{k:'thin',i:'💆‍♀️',l:'Hair thinning'},{k:'fat',i:'😴',l:'Fatigue'},{k:'crav',i:'🍬',l:'Sugar cravings'},{k:'dep',i:'😔',l:'Mood swings'},{k:'fert',i:'🤱',l:'Fertility concerns'},{k:'hvy',i:'🩸',l:'Heavy periods'}];
  function toggle(k){setChecked(p=>({...p,[k]:!p[k]}));setScore(null);}
  function check(){
    const cnt=Object.values(checked).filter(Boolean).length;
    const pct=(cnt/10)*100;
    let t,s;
    if(cnt===0){t='✅ No symptoms selected';s='You selected no symptoms. If you have concerns, a doctor checkup is always a good idea.';}
    else if(cnt<=2){t=`🟡 ${cnt}/10 — Low Risk`;s='A few symptoms noted. Maintain a healthy lifestyle and monitor.';}
    else if(cnt<=5){t=`🟠 ${cnt}/10 — Moderate Risk`;s='Several symptoms present. We recommend consulting a gynecologist.';}
    else{t=`🔴 ${cnt}/10 — High Risk`;s='Multiple symptoms indicating possible PCOS. Please book a consultation today.';}
    setScore({t,s,pct});
  }
  return (
    <div className="page">
      <div className="pg-hero"><div className="pg-hero-c">
        <p className="breadcrumb"><span onClick={()=>goTo('home')}>Home</span> › Symptoms</p>
        <h1>Recognizing <em>PCOD & PCOS</em></h1>
        <p>Early recognition leads to better outcomes. Use our self-checker tool.</p>
      </div></div>
      <section className="checker-wrap">
        <div className="container">
          <span className="sec-eyebrow" style={{color:'var(--rose)'}}>Self Assessment</span>
          <h2 className="sec-title" style={{color:'#fff'}}>Quick Symptom <em style={{color:'var(--rose)',fontStyle:'normal'}}>Checker</em></h2>
          <p style={{color:'rgba(255,255,255,.58)',fontSize:'.9rem',marginTop:'.3rem'}}>Select all symptoms you're experiencing. This is not a diagnosis — always consult a doctor.</p>
          <div className="chk-g">{items.map(c=><div key={c.k} className={`chk${checked[c.k]?' on':''}`} onClick={()=>toggle(c.k)}><span className="ci">{c.i}</span><input type="checkbox" readOnly checked={!!checked[c.k]} onChange={()=>{}}/><label>{c.l}</label></div>)}</div>
          <div style={{marginTop:'1.4rem'}}><button className="btn btn-rose btn-lg" onClick={check}>Check My Score</button></div>
          {score&&<div className="score-box"><div className="score-t">{score.t}</div><div className="score-bar-bg"><div className="score-bar" style={{width:score.pct+'%'}}/></div><div className="score-s">{score.s}</div></div>}
        </div>
      </section>
      <section className="sec" style={{background:'var(--blush)'}}>
        <div className="container tc">
          <span className="sec-eyebrow">Know the Difference</span>
          <h2 className="sec-title">PCOD <em>vs</em> PCOS</h2>
          <div className="cmp-wrap"><table><thead><tr><th>Aspect</th><th className="cmp-pcod">🌸 PCOD</th><th className="cmp-pcos">⚡ PCOS</th></tr></thead>
          <tbody>{[['Severity','Milder, more manageable','Complex endocrine disorder'],['Hormones','Slight hormonal imbalance','Significant androgen excess'],['Ovulation','Can still ovulate regularly','Ovulation disrupted or absent'],['Fertility','Conceiving is possible','Fertility treatment often needed'],['Prevalence','More common (~10% women)','Less common (~5% women)'],['Treatment','Diet & lifestyle changes','Medical + lifestyle intervention']].map(([a,b,c])=><tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody></table></div>
          <div style={{marginTop:'2rem'}}><button className="btn btn-rose btn-lg" onClick={()=>goTo('doctors')}>Consult a Specialist for Accurate Diagnosis</button></div>
        </div>
      </section>
    </div>
  );
}
