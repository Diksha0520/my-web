// frontend/src/components/Chatbot.jsx
import { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Chatbot() {
  const [open, setOpen]   = useState(false);
  const [msgs, setMsgs]   = useState([{ type:'bot', text:"Namaste! 🌸 I'm Aarogy AI. Ask me anything about PCOS, diet, or exercises. Login to enable AI responses!" }]);
  const [hist, setHist]   = useState([]);
  const [input, setInput] = useState('');
  const msgsRef           = useRef(null);
  const { user }          = useAuth();

  useEffect(() => {
    if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
  }, [msgs]);

  async function send(text) {
    const msg = (text || input).trim();
    if (!msg) return;
    setInput('');
    if (!user) {
      setMsgs(m => [...m, { type:'user', text:msg }, { type:'bot', text:'🔐 Please login to chat with AI.' }]);
      return;
    }
    const newHist = [...hist, { role:'user', content:msg }];
    setHist(newHist);
    setMsgs(m => [...m, { type:'user', text:msg }, { type:'bot', text:'Thinking... ✨', thinking:true }]);
    try {
      const res = await aiAPI.chat(msg, hist);
      const reply = res.data.reply || "I couldn't find an answer. Please try again!";
      setHist(h => [...h, { role:'assistant', content:reply }]);
      setMsgs(m => [...m.slice(0,-1), { type:'bot', text:reply }]);
    } catch (err) {
      const errMsg = err.response?.data?.error || 'AI service temporarily unavailable.';
      setMsgs(m => [...m.slice(0,-1), { type:'bot', text:`⚠️ ${errMsg}` }]);
    }
  }

  return (
    <div className="chat-fab">
      <div className={`chat-win${open?' open':''}`}>
        <div className="ch-hdr">
          <div className="ch-av">🌸</div>
          <div className="ch-info"><h4>Aarogy AI</h4><p>PCOS Health Assistant</p></div>
          <div className="ch-dot"/>
        </div>
        <div className="chat-msgs" ref={msgsRef}>
          {msgs.map((m,i) => (
            <div key={i} className={`cmsg ${m.type}${m.thinking?' thinking':''}`}>{m.text}</div>
          ))}
        </div>
        <div className="qk-row">
          {['What is PCOS?','Best diet for PCOS','Exercises for PCOS','PCOS and pregnancy'].map(q=>(
            <span key={q} className="qk" onClick={()=>send(q)}>{q}</span>
          ))}
        </div>
        <div className="chat-ia">
          <input
            className="chat-in"
            type="text"
            placeholder={user ? "Ask about PCOS, diet, exercises..." : "Login to chat with AI..."}
            value={input}
            onChange={e=>setInput(e.target.value)}
            onKeyDown={e=>{ if(e.key==='Enter'){ send(); }}}
            maxLength="500"
          />
          <button className="chat-send" onClick={()=>send()}>➤</button>
        </div>
      </div>
      <button className="chat-tog" onClick={()=>setOpen(o=>!o)} title="Chat with AI">
        {open ? '✕' : '💬'}
      </button>
    </div>
  );
}
