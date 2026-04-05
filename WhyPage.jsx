// frontend/src/pages/WhyPage.jsx
export default function WhyPage({ goTo, openModal }) {
  const cards = [
    {i:'👩‍⚕️',h:'Board-Certified Specialists',p:'Connect with gynecologists and endocrinologists trained in hormonal disorders.'},
    {i:'🤖',h:'AI Health Assistant',p:'Our AI chatbot answers PCOS questions 24/7. API key secured on the server.'},
    {i:'🎯',h:'Personalized Exercise Plans',p:'Evidence-based workouts tailored for hormonal balance and PCOS management.'},
    {i:'📊',h:'Comprehensive Tracking',p:'Log symptoms, cycles, nutrition, and sleep. Visualize meaningful patterns.'},
    {i:'🌿',h:'Holistic Approach',p:'Diet guidance, stress management, and lifestyle coaching — root causes first.'},
    {i:'🔒',h:'Private & Secure',p:'Passwords hashed with bcrypt. JWTs expire in 30 minutes. PostgreSQL backend.'},
    {i:'✅',h:'Google Verified Doctors',p:'Every doctor on our platform is verified through Google Places API for authenticity.'},
    {i:'💰',h:'Affordable Care',p:'Premium health shouldn\'t cost a fortune. Flexible plans from free to specialist.'},
  ];
  return (
    <div className="page">
      <div className="pg-hero">
        <div className="pg-hero-c">
          <p className="breadcrumb"><span onClick={()=>goTo('home')}>Home</span> › Why Us</p>
          <h1>Why <em>Aarogyashree?</em></h1>
          <p>Cutting-edge AI combined with compassionate human expertise — built for women with PCOD & PCOS.</p>
        </div>
      </div>
      <section className="sec"><div className="container tc">
        <span className="sec-eyebrow">Our Promise</span>
        <h2 className="sec-title">What Sets Us <em>Apart</em></h2>
        <div className="why-grid">{cards.map(c=><div key={c.h} className="why-card"><div className="why-icon">{c.i}</div><h3>{c.h}</h3><p>{c.p}</p></div>)}</div>
      </div></section>
      <div style={{textAlign:'center',padding:'3rem 2rem',background:'var(--blush)'}}>
        <h2 className="serif" style={{fontSize:'1.85rem',marginBottom:'1rem'}}>Ready? <em style={{color:'var(--rose)',fontStyle:'normal'}}>It's Free.</em></h2>
        <button className="btn btn-rose btn-lg" onClick={()=>openModal('register')}>Create Your Free Account 🌸</button>
      </div>
    </div>
  );
}
