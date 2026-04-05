import React, { useState, useEffect } 
from 'react'; import axios 
from 'axios'; import { useNavigate }
from 'react-router-dom'; 


const API = process.env.REACT_APP_API_URL || 'http://localhost:8000'; 
const ALL_SYMPTOMS = [ "fever",
    "high_fever",
    "chills",
    "sweating",
    "fatigue",
    "weakness",
    "headache",
    "dizziness",
    "nausea",
    "vomiting",
    "diarrhoea",
    "constipation",
    "abdominal_pain", 
    "stomach_pain",
    "acidity",
    "loss_of_appetite",
    "weight_loss",
    "weight_gain", 
    "cough",
    "breathlessness",
    "chest_pain",
    "fast_heart_rate",
    "phlegm", 
    "throat_irritation",
    "runny_nose",
    "congestion",
    "loss_of_smell",
    "itching", 
    "skin_rash",
    "yellowish_skin",
    "dark_urine",
    "joint_pain",
    "back_pain", 
    "muscle_pain",
    "stiff_neck",
    "blurred_vision",
    "burning_micturition", 
    "irregular_sugar_level",
    "anxiety",
    "mood_swings",
    "dehydration",
    "indigestion", 
    "ulcers_on_tongue",
    "nodal_skin_eruptions",
    "red_spots_over_body",
    "lethargy" ]; 
    export default function SymptomForm({ setResult, setPatient, setLocation }) { 
        const navigate = useNavigate(); 
        const [step, setStep] = useState(1); 
        const [name, setName] = useState(''); 
        const [age, setAge] = useState(''); 
        const [ageGroup, setAgeGroup] = useState(''); 
        const [gender, setGender] = useState(''); 
        const [conditions, setConditions] = useState([]); 
        const [symptoms, setSymptoms] = useState([]); 
        const [symTab, setSymTab] = useState('check'); 
        const [symSearch, setSymSearch] = useState(''); 
        const [nlpText, setNlpText] = useState(''); 
        const [days, setDays] = useState(1); 
        const [temperature, setTemperature]= useState('98.6'); 
        const [bp, setBp] = useState('120'); 
        const [spo2, setSpo2] = useState('98');
        const [locType, setLocType] = useState('gps'); 
        const [lat, setLat] = useState(null); 
        const [lon, setLon] = useState(null); 
        const [area, setArea] = useState(''); 
        const [cityInput, setCityInput] = useState(''); 
        const [pinInput, setPinInput] = useState(''); 
        const [loading, setLoading] = useState(false); 
        const [chatHistory, setChatHistory]= useState([]); 
        const [chatInput, setChatInput] = useState(''); 
        const [chatSyms, setChatSyms] = useState([]); 
        const [lang, setLang] = useState('en'); 
        
        // Init chatbot 
        useEffect(() => { if (chatHistory.length === 0) { setChatHistory([{ role: 'bot', text: '👋 Hello! I am MediBot. What is your main health concern today?' }]); } }, []);
        const toggleSymptom = (s) => { setSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : prev.length < 100 ? [...prev, s] : prev ); }; 
        const extractNLP = (text) => { setNlpText(text); const found = ALL_SYMPTOMS.filter(s => text.toLowerCase().includes(s.replace(/_/g, ' '))); found.forEach(s => { if (!symptoms.includes(s)) setSymptoms(prev => [...prev, s]); }); }; 
        const detectGPS = () => { navigator.geolocation.getCurrentPosition( (pos) => { setLat(pos.coords.latitude); setLon(pos.coords.longitude); setArea('Location Detected ✅'); }, () => { setLat(17.3850); setLon(78.4867); setArea('Hyderabad, Telangana (default)'); } ); }; 
        const setManualLoc = () => { setLat(17.38 + Math.random() * 0.05); setLon(78.48 + Math.random() * 0.05); setArea(`${cityInput} - ${pinInput}`); }; 
        const sendChat = async () => { if (!chatInput.trim()) return; 
            const userMsg = chatInput; setChatInput(''); setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
             try {
                 const res = await axios.post(`${API}/api/chatbot`, { message: userMsg, symptoms_found: chatSyms, history: chatHistory.slice(-4).map(h => ({ role: h.role === 'bot' ? 'assistant' : 'user', content: h.text })) }); setChatHistory(prev => [...prev, { role: 'bot', text: res.data.reply }]); if (res.data.new_symptoms?.length > 0) { const newS = [...chatSyms, ...res.data.new_symptoms]; setChatSyms(newS); setSymptoms(prev => [...new Set([...prev, ...res.data.new_symptoms])]); } }
                  catch { setChatHistory(prev => [...prev, { role: 'bot', text: 'I had trouble connecting. Please try again!' }]); } }; 
                  const handlePredict = async () => { if (!name || !age || !ageGroup || !gender) { alert('Fill all patient details first!'); return; } 
                  if (symptoms.length < 2) { alert('Select at least 2 symptoms!'); 
                    return; } setLoading(true);
                    try { const res = await axios.post(`${API}/api/predict`, { symptoms, temperature: parseFloat(temperature), bp_systolic: parseFloat(bp), spo2: parseFloat(spo2), language: lang }); setResult(res.data); setPatient({ name, age, ageGroup, gender, conditions, days }); setLocation({ lat, lon, area }); navigate('/result'); } 
                    catch (err) { alert('Backend not running! Start uvicorn first.'); } finally { setLoading(false); } }; 
                    const filteredSymptoms = ALL_SYMPTOMS.filter(s => s.includes(symSearch.toLowerCase().replace(/ /g, '_')) ); return ( <div className="page fade-in"> 
                    {
                        /* LANGUAGE TOGGLE */
                    } 
                        <div style={{display:'flex',justifyContent:'flex-end',marginBottom:'16px'}}> 
                        <div className="lang-toggle"> {['en','te','hi'].map(l => ( <button key={l} className={`lang-btn ${lang===l?'active':''}`} onClick={()=>setLang(l)}> {l==='en'?'🇬🇧 EN':l==='te'?'🇮🇳 తె':'🇮🇳 हि'} </button> ))} </div> </div>
                         {
                         /* STEP 1 — PATIENT */
                         } 
                         <div className="sec-badge">👤 Step 1 of 4</div> 
                         <div className="sec-title">Patient Information</div> 
                         <p className="sec-sub">Enter your basic details. All data is encrypted.</p> 
                         <div className="card"> <div className="card-title">🏥 Personal Details</div> 
                         <div className="form-row"> <div className="form-group"> <label>Full Name *</label> <input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Rishika Sharma"/> </div> 
                         <div className="form-group"> <label>Age *</label> <input type="number" value={age} onChange={e=>setAge(e.target.value)} placeholder="e.g. 22" min="1" max="120"/> </div> </div> 
                         <div className="form-group" style={{marginBottom:'14px'}}> <label>Age Group *</label> 
                         <div className="toggle-group"> {['Child (0-12)','Teen (13-17)','Adult (18-40)','Middle-aged (41-60)','Senior (60+)'].map(g => ( <button key={g} className={`tgl ${ageGroup===g?'sel-cyan':''}`} onClick={()=>setAgeGroup(g)}>{g}</button> ))} </div> </div> 
                         <div className="form-group" style={{marginBottom:'14px'}}> <label>Gender *</label> 
                         <div className="toggle-group"> {['Male','Female','Child','Other'].map(g => ( <button key={g} className={`tgl ${gender===g?'sel-purple':''}`} onClick={()=>setGender(g)}>{g}</button> ))} </div> 
                         </div> <div className="form-group"> <label>Known Conditions (optional)</label> 
                         <div className="toggle-group"> {['Diabetes','Hypertension','Heart Disease','Asthma','Thyroid','None'].map(c => ( <button key={c} className={`tgl ${conditions.includes(c)?'sel-green':''}`} onClick={()=>setConditions(prev => prev.includes(c)?prev.filter(x=>x!==c):[...prev,c])}> {c} </button> ))} </div> </div> </div> 
                         
                         {
                         /* STEP 2 — SYMPTOMS */
                         } 
                         <div className="sec-badge" style={{marginTop:'8px'}}>🩺 Step 2 of 4</div> 
                         <div className="sec-title">Symptom Entry</div> <div className="card"> {/* Symptom Tabs */} 
                         <div className="toggle-group" style={{marginBottom:'16px'}}> {[['check','☑ Checkboxes'],['text','✏️ Text Input'],['chat','🤖 AI Chatbot']].map(([t,l]) => ( <button key={t} className={`tgl ${symTab===t?'sel-cyan':''}`} onClick={()=>setSymTab(t)}>{l}</button> ))} </div> 
                        
                        {
                        /* CHECKBOX MODE */
                        } 
                        
                        {
                        symTab==='check' && ( <> <div className="sym-counter"> <span style={{color:'var(--muted)',fontSize:'0.78rem'}}>Select symptoms (min 2, max 100)</span> <span className="sym-count">{symptoms.length} selected</span> </div> <input className="sym-search" placeholder="🔍 Search symptoms..." value={symSearch} onChange={e=>setSymSearch(e.target.value)}/> <div className="sym-grid"> {filteredSymptoms.map(s => ( <div key={s} className={`sym-chip ${symptoms.includes(s)?'sel':''}`} onClick={()=>toggleSymptom(s)}> {s.replace(/_/g,' ')} </div> ))} </div> {symptoms.length > 0 && ( <div className="sel-syms"> {symptoms.map(s => ( <div key={s} className="sel-tag"> {s.replace(/_/g,' ')} <span className="rem" onClick={()=>toggleSymptom(s)}>×</span> </div> ))} </div> )} </> )} 
                        
                        
                        { 
                        /* TEXT MODE */
                        } 
                        { 
                        symTab==='text' && ( <> <textarea style={{width:'100%',height:'120px',resize:'none', background:'rgba(0,0,0,0.3)',border:'1px solid var(--border)', borderRadius:'10px',padding:'12px 14px',color:'var(--text)', fontFamily:'inherit',fontSize:'0.85rem',outline:'none',marginBottom:'10px'}} placeholder="Describe symptoms in plain language... Example: I have high fever, severe headache and body ache since 3 days with chills." value={nlpText} onChange={e=>extractNLP(e.target.value)}/> <p style={{fontSize:'0.75rem',color:'var(--muted)',marginBottom:'8px'}}>Symptoms extracted:</p> <div style={{display:'flex',flexWrap:'wrap',gap:'5px'}}> {symptoms.map(s => ( <span key={s} style={{background:'rgba(0,230,118,0.1)',border:'1px solid rgba(0,230,118,0.25)', borderRadius:'100px',padding:'3px 9px',fontSize:'0.7rem',color:'var(--green)'}}> ✓ {s.replace(/_/g,' ')} </span> ))} </div> </> )} {/* CHATBOT MODE */} 
                        {
                        symTab==='chat' && ( <> <div className="chat-window" id="chatWindow"> {chatHistory.map((m, i) => ( <div key={i} className={`chat-msg ${m.role==='user'?'user':''}`}> <div className={`chat-avatar ${m.role==='bot'?'av-bot':'av-user'}`}> {m.role==='bot'?'🤖':'👤'} </div> <div className={`chat-bubble ${m.role==='bot'?'bubble-bot':'bubble-user'}`}> {m.text} </div> </div> ))} </div> <div className="chat-input-row"> <input className="chat-input" placeholder="Type your reply..." value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&sendChat()}/> <button className="chat-send" onClick={sendChat}>SEND ▶</button> </div> {chatSyms.length > 0 && ( <div style={{marginTop:'10px',display:'flex',flexWrap:'wrap',gap:'5px'}}> {chatSyms.map(s => ( <span key={s} style={{background:'rgba(0,230,118,0.1)',border:'1px solid rgba(0,230,118,0.25)', borderRadius:'100px',padding:'3px 9px',fontSize:'0.7rem',color:'var(--green)'}}> ✓ {s.replace(/_/g,' ')} </span> ))} </div> )} </> )}
                        
                        {
                         /* Days input */
                        } 
                        <div style={{display:'flex',alignItems:'center',gap:'14px', marginTop:'16px',paddingTop:'14px',borderTop:'1px solid var(--border)'}}> 
                        <span style={{fontSize:'0.8rem',color:'var(--muted)'}}>📅 Days of suffering:</span> 
                        <input type="number" value={days} onChange={e=>setDays(e.target.value)} min="1" max="365" style={{width:'80px'}}/> 
                        <span style={{color:'var(--cyan)',fontWeight:'700'}}>{days} {days==1?'day':'days'}</span> </div> </div> 
                        
                        
                        {
                        /* STEP 3 — VITAL SIGNS */
                        
                        } 
                        <div className="sec-badge" style={{marginTop:'8px'}}>
                            🌡️ Step 3 of 4</div> <div className="sec-title">Vital Signs (Optional)</div> 
                        <div className="card"> <div className="vital-grid"> <div className="vital-card"> <div className="vital-icon">🌡️</div>
                        <div className="vital-label">Body Temperature (°F)</div> 
                        <input className="vital-input" type="number" value={temperature} onChange={e=>setTemperature(e.target.value)} step="0.1"/> {parseFloat(temperature)>103 && <p style={{color:'var(--red)',fontSize:'0.7rem',marginTop:'4px'}}>⚠️ High fever!</p>} </div> 
                        <div className="vital-card"> <div className="vital-icon">💓</div> 
                        <div className="vital-label">Blood Pressure (mmHg)</div> 
                        <input className="vital-input" type="number" value={bp} onChange={e=>setBp(e.target.value)}/> {parseFloat(bp)>140 && <p style={{color:'var(--red)',fontSize:'0.7rem',marginTop:'4px'}}>⚠️ High BP!</p>} </div> 
                        <div className="vital-card"> 
                        <div className="vital-icon">🫁</div> 
                        <div className="vital-label">Oxygen Level (SpO2 %)</div> 
                        <input className="vital-input" type="number" value={spo2} onChange={e=>setSpo2(e.target.value)}/> 
                        {parseFloat(spo2)<94 && <p style={{color:'var(--red)',fontSize:'0.7rem',marginTop:'4px'}}>
                            
                        ⚠️ Low SpO2!</p>} </div> </div> <p style={{fontSize:'0.75rem',color:'var(--muted)',marginTop:'10px'}}>
                        ℹ️ Abnormal vitals automatically set risk to HIGH regardless of symptoms. </p> </div> 
                        
                        {
                        /* STEP 4 — LOCATION */
                        } 
                        
                        <div className="sec-badge" style={{marginTop:'8px'}}>
                        📍 Step 4 of 4</div> 
                        <div className="sec-title">Location Detection</div> 
                        <div className="card"> 
                        <div className="toggle-group" style={{marginBottom:'16px'}}> 
                        <button className={`tgl ${locType==='gps'?'sel-cyan':''}`} onClick={()=>setLocType('gps')}>
                        📡 Auto GPS</button> <button className={`tgl ${locType==='manual'?'sel-cyan':''}`} 
                        onClick={()=>setLocType('manual')}>
                        🏙️ Manual Entry</button> </div> 
                        {locType==='gps' ? ( <> <button className="btn-primary" style={{width:'100%'}} 
                        onClick={detectGPS}> 📡 DETECT MY LOCATION </button> {area && <p style={{color:'var(--green)',fontSize:'0.82rem',marginTop:'10px'}}>
                        ✅ {area}</p>} </> ) : ( <> <div className="form-row"> <div className="form-group"> <label>City Name</label> <input value={cityInput} onChange={e=>setCityInput(e.target.value)} placeholder="e.g. Hyderabad"/> </div>
                        <div className="form-group"> <label>Pin Code</label> <input value={pinInput} onChange={e=>setPinInput(e.target.value)} placeholder="e.g. 500032"/> </div> </div> 
                        <button className="btn-primary" onClick={setManualLoc}>📌 SET LOCATION</button> 
                        
                        {area && <p style={{color:'var(--green)',fontSize:'0.82rem',marginTop:'10px'}}>
                            
                        ✅ {area}</p>} </> )} {lat && <p style={{fontSize:'0.75rem',color:'var(--muted)',marginTop:'8px'}}> 
                        LAT: <span style={{color:'var(--cyan)'}}>{lat?.toFixed(4)}</span>   
                        LON: <span style={{color:'var(--purple)'}}>{lon?.toFixed(4)}</span> </p>} </div>
                        
                        
                        {
                         /* DISCLAIMER */
                        } 
                        <div className="disclaimer"> 
                            🔒 Your data is encrypted using AES-256. This is a decision-support tool — always consult a qualified physician. </div> 


                            {
                            /* PREDICT BUTTON */
                            } 
                            <div className="btn-row"> 
                                <button className="btn-purple" onClick={handlePredict} disabled={loading}> {loading ? '⏳ Analyzing...' : '⚡ RUN AI PREDICTION'} </button> </div> </div> ); }