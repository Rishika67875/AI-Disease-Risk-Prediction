import React, { useState, useEffect } 
from 'react'; import { useNavigate } 
from 'react-router-dom'; 
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } 
from 'recharts'; import axios from 'axios'; 
const API = process.env.REACT_APP_API_URL || 'http://localhost:8000'; 
export default function Result({ data, patient, location }) 
{ 
    const navigate = useNavigate(); 
    const [phone, setPhone] = useState(''); 
    const [alertSent, setAlertSent] = useState(false); 
    const [dietOpen, setDietOpen] = useState(true); 
    const [pdfLoading, setPdfLoading] = useState(false); 
    // Animate confidence bars on mount
    useEffect(() => { 
        const bars = document.querySelectorAll('.dc-fill'); bars.forEach(b => { b.style.width = b.dataset.w + '%'; }); }, []); 
        const RISK_CFG = { High: { icon: '🔴', cls: 'high', msg: 'Seek immediate specialist consultation' }, Medium: { icon: '🟡', cls: 'medium', msg: 'Consult a doctor within 2-3 days' }, Low: { icon: '🟢', cls: 'low', msg: 'Monitor symptoms. Consult if worsens' }, }; 
        const rc = RISK_CFG[data.risk] || RISK_CFG.Medium; 
        const downloadPDF = async () => { setPdfLoading(true); try { 
            const res = await axios.post(`${API}/api/report`, { name: patient?.name, disease: data.disease, risk: data.risk, confidence: data.confidence, specialist: data.specialist, symptoms: [], top3: data.top3 }, { responseType: 'blob' }); 
        const url = URL.createObjectURL(new Blob([res.data])); 
        const a = document.createElement('a'); a.href = url; a.download = `Report_${patient?.name}.pdf`; a.click(); } catch { alert('PDF generation failed. Make sure backend is running!'); } finally { setPdfLoading(false); } }; 
        const sendWhatsApp = async () => { if (!phone) { alert('Enter phone number first!'); return; } 
        const res = await axios.post(`${API}/api/alert/whatsapp`, { name: patient?.name, disease: data.disease, risk: data.risk, specialist: data.specialist, confidence: data.confidence, phone }); 
        setAlertSent(true); alert(res.data.status === 'sent' ? '✅ WhatsApp alert sent!' : `Demo mode: ${res.data.message}`); };
         // Chart data for disease probability dashboard 
         const chartData = data.top3?.map(d => ({ name: d.disease.length > 12 ? d.disease.substring(0,12)+'...' : d.disease, confidence: d.confidence, fullName: d.disease })) || []; 
         const COLORS = ['#00e5ff', '#a855f7', '#4a7090']; 
         return ( <div className="page fade-in"> 
         
         {/* RISK HERO */} 

         <div className={`risk-hero ${rc.cls}`}>
        <div className="risk-icon">{rc.icon}</div> 
        <div className={`risk-label ${rc.cls}`}> {data.risk_label || `${data.risk} RISK`} </div> 
        <div className="risk-sub">{rc.msg}</div> {data.vitals_alert && ( <div style={{background:'rgba(255,23,68,0.15)',border:'1px solid rgba(255,23,68,0.3)', borderRadius:'8px',padding:'8px 16px',marginTop:'12px',fontSize:'0.8rem',color:'#ff1744'}}> ⚠️ Critical vitals detected — HIGH RISK override applied </div> )} </div> 
        
        {/* TOP 3 PREDICTIONS */} 
        
        <div className="card"> <div className="card-title">🔬 AI Disease Predictions (Top 3)</div> 


        {data.top3?.map((d, i) => ( <div key={i} className="disease-card"> 
        <div className="dc-top"> <div className="dc-rank">{i+1}</div> 
        <div className="dc-name">{d.disease}</div> <div className="dc-conf">{d.confidence}%</div> </div> 
        <div className="dc-bar"> <div className="dc-fill" data-w={d.confidence} style={{width:'0%'}}></div> </div> 
        <div className="dc-spec"> Recommended Specialist: <span>{d.specialist}</span> </div> </div> ))} </div> 
        
        {/* DISEASE PROBABILITY DASHBOARD */} 
        <div className="card"> <div className="card-title">📊 Disease Probability Dashboard</div> 
        <ResponsiveContainer width="100%" height={220}> <BarChart data={chartData} margin={{top:10,right:10,left:0,bottom:30}}> 
            <XAxis dataKey="name" tick={{fill:'#4a7090',fontSize:11}} interval={0}/> 
            <YAxis tick={{fill:'#4a7090',fontSize:11}} domain={[0,100]}/> 
            <Tooltip formatter={(val, name, props) => [`${val}%`, props.payload.fullName]} 
            contentStyle={{background:'#071422',border:'1px solid rgba(0,229,255,0.2)',borderRadius:'8px',color:'#e8f4fd'}} /> 
            <Bar dataKey="confidence" radius={[6,6,0,0]}> {chartData.map((_, i) => <Cell key={i} fill={COLORS[i]}/>)} </Bar> </BarChart> </ResponsiveContainer> 
        </div> {/* DIET & EXERCISE */} {data.diet && ( <div className="card"> 
        <div className="card-title" style={{cursor:'pointer'}} onClick={()=>setDietOpen(!dietOpen)}> 🥗 Diet & Exercise Plan for {data.disease}  {dietOpen?'▲':'▼'} </div> {dietOpen && ( <div className="diet-cols"> 
        <div className="diet-col"> <h5>✅ Foods to Eat</h5> <div className="food-tags"> {data.diet.eat?.map(f => <span key={f} className="ft-eat">{f}</span>)} </div> </div> 
        <div className="diet-col"> <h5>❌ Foods to Avoid</h5> <div className="food-tags"> {data.diet.avoid?.map(f => <span key={f} className="ft-avoid">{f}</span>)} </div> </div> 
        <div className="diet-col"> <h5>🏃 Exercise Plan</h5> <div className="food-tags"> {data.diet.exercise?.map(f => <span key={f} className="ft-ex">{f}</span>)} </div> </div> </div> )} </div> )} {/* PDF REPORT */} 
        <div className="card"> <div className="card-title">📄 Download PDF Report</div> 
        <p style={{fontSize:'0.82rem',color:'var(--muted)',marginBottom:'14px'}}> Generate a professional PDF report with all predictions, diet plan and details. </p> 
        <button className="btn-green" onClick={downloadPDF} disabled={pdfLoading}> {pdfLoading ? '⏳ Generating...' : '📥 DOWNLOAD PDF REPORT'} </button> </div> 
        
        
        {/* WHATSAPP ALERT */} 
        
        <div className="card"> <div className="card-title">🔔 Send WhatsApp Alert</div> 
        <div className="form-row"> <div className="form-group"> 
            <label>Phone Number (with country code)</label> 
            <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="e.g. +919876543210"/> </div> 
            <div className="form-group" style={{justifyContent:'flex-end'}}> 
                <button className="btn-green" onClick={sendWhatsApp} disabled={alertSent}> {alertSent ? '✅ Alert Sent!' : '📲 SEND WHATSAPP'} </button> </div> </div> </div> 
                
                
                {/* BUTTONS */} 
                <div className="btn-row"> 
                    <button className="btn-primary" onClick={()=>navigate('/map')}> 🗺️ View Nearby {data.specialist}s </button> 
                    
                <button className="btn-outline" onClick={()=>navigate('/')}> 🔄 New Prediction </button> </div> 
                
                
                {/* DISCLAIMER */} 
                
                <div className="disclaimer" style={{marginTop:'16px'}}> 
                    ⚠️ <strong style={{color:'var(--yellow)'}}>Medical Disclaimer:</strong> This AI prediction is for informational purposes only. Always consult a qualified healthcare professional. </div> </div> ); }