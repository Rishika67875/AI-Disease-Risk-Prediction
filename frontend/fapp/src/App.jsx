import React, { useState } 
from 'react'; 
import { BrowserRouter as Router, Routes, Route, Navigate } 
from 'react-router-dom'; import SymptomForm 
from './pages/SymptomForm'; import Result 
from './pages/Result'; import DoctorMap 
from './pages/DoctorMap'; import './App.css'; 
function App() { 
    const [predictionData, setPredictionData] = useState(null); 
    const [patientData, setPatientData] = useState(null); 
    const [location, setLocation] = useState(null); 
    return ( <Router> <div className="app"> {/* NAVBAR */} 
    <nav className="navbar"> <div className="nav-logo"> 
        <span className="logo-main">AI</span> 
        <span className="logo-dash">-DRPRS</span> </div> 
        <div className="nav-center"> AI-Based Disease Risk Prediction & Recommendation System </div> 
        <div className="nav-status"> <span className="status-dot"></span> AI ONLINE </div> </nav>
         {/* ROUTES */} <Routes> 
            <Route path="/" 
            element={ 
            <SymptomForm setResult={setPredictionData} setPatient={setPatientData} setLocation={setLocation} /> } /> 
            <Route path="/result" element={ predictionData ? 
            <Result data={predictionData} patient={patientData} location={location} /> : 
            <Navigate to="/" /> } /> 
            <Route path="/map" element={ predictionData ? 
            <DoctorMap specialist={predictionData.specialist} location={location} /> : 
            <Navigate to="/" /> } /> 
            </Routes> </div> </Router> ); } 
            export default App;