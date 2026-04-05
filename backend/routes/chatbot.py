from fastapi import APIRouter 
import anthropic, os, random 
router = APIRouter() 
FALLBACK_REPLIES = [ "Hello! I'm MediBot 🤖. What is your main health concern today?", 
                    "I understand. Do you have fever, pain, or cough along with this?", 
                    "How many days have you had these symptoms?", 
                    "Are you experiencing any fatigue or weakness too?", 
                    "I have noted your symptoms. Click ANALYZE to get your AI prediction!", ] 
SYMPTOM_KEYWORDS = [ "fever", 
                    "cough", 
                    "headache", 
                    "fatigue", 
                    "chest pain", 
                    "joint pain", 
                    "vomiting", 
                    "nausea", 
                    "skin rash", 
                    "breathlessness", 
                    "chills", 
                    "sweating",
                    "back pain", 
                    "dizziness", 
                    "weakness", 
                    "abdominal pain",
                    "diarrhoea", 
                    "constipation",
                    "loss of appetite",
                    "weight loss", 
                    "itching", 
                    "dark urine", 
                    "yellowish skin",
                    "runny nose", 
                    "sore throat", 
                    "muscle pain",
                    "anxiety" ] 
@router.post("/chatbot") 
def chatbot(data: dict): 
    user_message = data.get("message", "") 
    symptoms_found = data.get("symptoms_found", [])
    history = data.get("history", []) 
    # Try Claude API 
    try: 
        api_key = os.getenv("ANTHROPIC_API_KEY", "") 
        if not api_key or api_key == "your-claude-api-key-here": 
            raise ValueError("No API key") 
        client = anthropic.Anthropic(api_key=api_key) 
        messages = [] 
        for h in history[-4:]: 
            messages.append({"role": h["role"], "content": h["content"]}) 
            messages.append({"role": "user", "content": user_message}) 
            response = client.messages.create( model="claude-sonnet-4-20250514", 
                                              max_tokens=150, 
                                              system=f"""You are MediBot, a friendly medical symptom collector. Symptoms found so far: {symptoms_found} Rules: - Ask about one symptom at a time - Keep replies under 2 sentences - Never give a diagnosis - After 3+ symptoms, say "Click ANALYZE to get your prediction!" """, messages=messages ) 
            reply = response.content[0].text 
        except Exception: 
            # Smart fallback based on symptom count 
        count = len(symptoms_found) 
        if count == 0: 
            reply = FALLBACK_REPLIES[0] 
        elif count == 1: 
            reply = FALLBACK_REPLIES[1] 
        elif count == 2: 
            reply = FALLBACK_REPLIES[2] 
        elif count == 3: 
            reply = FALLBACK_REPLIES[3]
        else: 
            reply = FALLBACK_REPLIES[4]
            # Extract symptoms from user message 
            new_symptoms = [] 
            msg_lower = user_message.lower() 
            for sym in SYMPTOM_KEYWORDS: 
                sym_key = sym.replace(" ", "_") 
                if sym in msg_lower and sym_key not in symptoms_found:
                    new_symptoms.append(sym_key) 
                    return { "reply": reply, "new_symptoms": new_symptoms, "total_found":len(symptoms_found) + len(new_symptoms) } 
                @router.get("/chatbot/start") 
                def chatbot_start(): 
                    return { "reply": "👋 Hello! I'm MediBot, your AI health assistant. I'll help identify your symptoms for analysis. What is your main health concern today?",
                            "new_symptoms": [], "total_found": 0 }