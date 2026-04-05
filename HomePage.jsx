// frontend/src/pages/HomePage.jsx
export default function HomePage({ goTo, openModal }) {
  const cards = [
    {p:'why',icon:'🌟',h:'Why Choose Us',d:'Our unique approach to PCOS care'},
    {p:'symptoms',icon:'🔍',h:'Symptoms Guide',d:'Recognize and understand PCOS signs'},
    {p:'exercises',icon:'🧘‍♀️',h:'Exercise Plans',d:'Hormone-balancing workouts'},
    {p:'doctors',icon:'👩‍⚕️',h:'Our Doctors',d:'Book with certified specialists'},
    {p:'dashboard',icon:'📊',h:'My Dashboard',d:'Track your health journey'},
    {p:'contact',icon:'💌',h:'Contact Us',d:"We're here to support you"},
  ];
  return (
    <div className="page">
      <section className="hero">
        <div className="orb orb1"/><div className="orb orb2"/>
        <div className="hero-body">
          <span className="hero-tag">✨ Trusted by Women Across India</span>
          <h1>Take Control of Your <em>PCOD & PCOS</em> Journey</h1>
          <p>Expert-guided care, AI-powered insights, and a supportive community designed for every woman managing hormonal health.</p>
          <div className="hero-btns">
            <button className="btn btn-rose btn-lg" onClick={()=>openModal('register')}>Start Your Journey Free</button>
            <button className="btn btn-ghost btn-lg" onClick={()=>goTo('why')}>Explore Features</button>
          </div>
        </div>
        <div className="hero-floor"/>
      </section>
      <div className="stats-bar">
        <div className="stats-g">
          {[['1 in 10','Women affected by PCOS globally'],['90%+','Improvement with guided lifestyle'],['50+','Specialist doctors on board'],['24/7','AI support always available']].map(([n,l])=>(
            <div key={n}><div className="stat-n">{n}</div><div className="stat-l">{l}</div></div>
          ))}
        </div>
      </div>
      <section className="sec" style={{background:'var(--blush)'}}>
        <div className="container tc">
          <span className="sec-eyebrow">Explore the Platform</span>
          <h2 className="sec-title">Everything You Need <em>in One Place</em></h2>
          <p className="sec-sub">Navigate to any section and start your wellness journey today.</p>
          <div className="ql-grid">
            {cards.map(c=>(
              <div key={c.p} className="ql-card" onClick={()=>goTo(c.p)}>
                <div className="ql-icon">{c.icon}</div>
                <h3>{c.h}</h3><p>{c.d}</p>
                <span className="ql-arr">Explore →</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
