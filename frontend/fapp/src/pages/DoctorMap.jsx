import React, { useState, useEffect } 
from 'react'; 
import { MapContainer, TileLayer, Marker, Popup, Circle } 
from 'react-leaflet'; import L 
from 'leaflet'; import 'leaflet/dist/leaflet.css'; 
import axios 
from 'axios'; import { useNavigate } 
from 'react-router-dom'; 
const API = process.env.REACT_APP_API_URL || 'http://localhost:8000'; 
// Fix Leaflet icon issue 
delete L.Icon.Default.prototype._getIconUrl; 
L.Icon.Default.mergeOptions({ iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png', iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png', shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png', }); 

// Custom hospital icon 
const hospitalIcon = new L.Icon({ iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png', shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png', iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], }); 
export default function DoctorMap({ specialist, location }) 
{ 
    const navigate = useNavigate(); 
    const [hospitals, setHospitals] = useState([]); 
    const [loading, setLoading] = useState(true); 
    const [filter, setFilter] = useState('all'); 
    const lat = location?.lat || 17.3850; 
    const lon = location?.lon || 78.4867; useEffect(() => { fetchHospitals(); }, []); 
    const fetchHospitals = async () => { setLoading(true); try { 
        const res = await axios.get(`${API}/api/doctors`, { params: { lat, lon, specialist, radius: 5000 } }); 
        setHospitals(res.data.hospitals || []); } 
        catch { 


            // Fallback data 
            
            setHospitals([ { name: 'Apollo Hospital', specialty: specialist, distance: 0.8, phone: '040-23607777', lat: lat+0.005, lon: lon+0.003 }, { name: 'KIMS Hospital', specialty: specialist, distance: 1.2, phone: '040-44885000', lat: lat-0.007, lon: lon+0.005 }, { name: 'Yashoda Hospital', specialty: specialist, distance: 2.1, phone: '040-45670456', lat: lat+0.012, lon: lon-0.008 }, { name: 'Care Hospital', specialty: specialist, distance: 2.4, phone: '040-30418000', lat: lat-0.015, lon: lon+0.010 }, { name: 'Medicover Hospital', specialty: specialist, distance: 3.0, phone: '040-68101000', lat: lat+0.018, lon: lon-0.012 }, ]); } finally { setLoading(false); } }; 
            const filtered = filter === 'near' ? [...hospitals].sort((a,b) => a.distance - b.distance).slice(0,3) : hospitals; return ( 
            <div className="page fade-in"> 
            <div className="sec-badge">
                🗺️ Hospital Finder</div> 
                <div className="sec-title">Nearby {specialist}s</div> 
                <p className="sec-sub"> Showing hospitals within 5km of your location — {location?.area || 'Detected area'} </p>
                
                
                 {/* FILTER */} 
                 
                 <div className="toggle-group" style={{marginBottom:'16px'}}> {[['all','All Hospitals'],['near','Nearest 3']].map(([f,l]) => ( <button key={f} className={`tgl ${filter===f?'sel-cyan':''}`} onClick={()=>setFilter(f)}>{l}</button> ))} </div>
                 
                 
                 
                  {/* LEAFLET MAP */} 
                  
                  
                  {loading ? ( <div className="spinner-wrap"> <div className="spinner"></div> 
                  <p style={{color:'var(--muted)'}}>Finding nearby hospitals...</p> </div> ) : ( <> 
                  <div className="map-container" style={{marginBottom:'20px'}}> 
                    <MapContainer center={[lat, lon]} zoom={14} style={{height:'400px',width:'100%'}}> 
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='© OpenStreetMap contributors' /> {/* Patient location */} 
                        <Circle center={[lat,lon]} radius={5000} color="#00e5ff" fillColor="#00e5ff" fillOpacity={0.05}/>
                        <Marker position={[lat,lon]}> 
                            <Popup><strong>
                                
                                📍 Your Location</strong></Popup> </Marker>
                                
                                
             {/* Hospital markers */} 
             
             {filtered.map((h, i) => (
                 <Marker key={i} position={[h.lat, h.lon]} icon={hospitalIcon}> 
                 <Popup> <strong>🏥 {h.name}</strong><br/>
                  {h.specialty}<br/> 📞 {h.phone}<br/> 📏 {h.distance} km away </Popup> </Marker> ))} </MapContainer> </div>
                  
                  
                  
                   {/* HOSPITAL LIST */}
                   
                    {filtered.map((h, i) => ( <div key={i} className={`hosp-card ${i===0?'recommended':''}`}> 
                        <div className="hosp-icon">🏥</div> 
                        <div className="hosp-info"> 
                            <div className="hosp-name"> {h.name} {i===0 && 
                                
                                <span className="rec-badge">RECOMMENDED</span>} </div>
                            <div className="hosp-spec"> {h.specialty} · 📞 {h.phone} </div> </div> 
                        <div style={{textAlign:'right'}}> 
                            <div className="hosp-dist">{h.distance} km</div> 
                            <div className="hosp-stars">⭐⭐⭐⭐</div> </div> </div> ))} </> )}
                            <div className="btn-row"> 
                                <button className="btn-outline" onClick={()=>navigate('/result')}>← Back to Results</button>
                                 <button className="btn-outline" onClick={()=>navigate('/')}>🔄 New Prediction</button> </div> </div> ); }