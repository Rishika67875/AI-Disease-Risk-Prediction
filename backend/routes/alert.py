from fastapi import APIRouter 
import os 
router = APIRouter() 
@router.post("/alert/whatsapp") 
def send_whatsapp(data: dict): 
    name = data.get("name", "Patient") 
    disease = data.get("disease", "--") 
    risk = data.get("risk", "--") 
    specialist = data.get("specialist", "--") 
    phone = data.get("phone", "") 
    confidence = data.get("confidence", 0) 
    message_body = f"""🏥 AI Disease Risk Prediction Result 
    👤 Patient: {name} 🔬 Disease: {disease} 
    ⚠️ Risk Level: {risk} 
    📊 Confidence: {confidence}% 
    🩺 See a: {specialist} 
    📍 Find nearby {specialist}s on the app map. 
    ⚠️ DISCLAIMER: This is AI-generated. Please consult a qualified doctor for proper diagnosis. — AI-DRPRS System""" 
    try: 
        from twilio.rest import Client 
        sid = os.getenv("TWILIO_SID", "") 
        token = os.getenv("TWILIO_TOKEN", "") 
        from_ = os.getenv("TWILIO_FROM", "whatsapp:+14155238886")
        if not sid or sid == "your-twilio-sid-here": 
            return { "status": "demo", "message": "WhatsApp alert feature ready! Add Twilio keys in .env to activate.", "preview": message_body } 
        client = Client(sid, token) 
        msg = client.messages.create( from_=from_, to=f"whatsapp:{phone}", body=message_body ) 
        return {"status": "sent", "message_id": msg.sid} 
    except Exception as e: 
        return { "status": "demo", "message": f"Demo mode. Add Twilio keys to activate. Error: {str(e)}", "preview": message_body }