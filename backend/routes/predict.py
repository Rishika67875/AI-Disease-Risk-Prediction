from fastapi import APIRouter 
import joblib, numpy as np, os 
router = APIRouter() 
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) 
model = joblib.load(os.path.join(BASE, "model", "disease_model.pkl")) 
le = joblib.load(os.path.join(BASE, "model", "label_encoder.pkl")) 
sym_cols = joblib.load(os.path.join(BASE, "model", "symptom_columns.pkl")) 
RISK = { "Malaria": "High", 
        "Pneumonia": "High", 
        "Dengue": "High", 
        "Typhoid": "High", 
        "Tuberculosis": "High", 
        "Heart Disease": "High", 
        "Hepatitis B": "High", 
        "Hepatitis C": "High", 
        "AIDS": "High", 
        "Paralysis (brain hemorrhage)": "High", 
        "Chronic Kidney Disease": "High", 
        "Diabetes": "Medium", 
        "Migraine": "Medium", 
        "Arthritis": "Medium", 
        "Hypertension": "Medium", 
        "Hypothyroidism": "Medium", 
        "Bronchial Asthma": "Medium", 
        "Peptic Ulcer Disease": "Medium", 
        "GERD": "Medium", 
        "Urinary Tract Infection": "Medium", 
        "Common Cold": "Low", 
        "Allergy": "Low", 
        "Fungal Infection": "Low", 
        "Acne": "Low", 
        "Chicken Pox": "Low", 
        "Impetigo": "Low", 
        "Dimorphic Hemorrhoids": "Low", 
        "Drug Reaction": "Low", } 
SPEC = { "Malaria": "General Physician", 
        "Dengue": "General Physician", 
        "Typhoid": "General Physician", 
        "Common Cold": "General Physician", 
        "Pneumonia": "Pulmonologist", 
        "Tuberculosis": "Pulmonologist", 
        "Bronchial Asthma": "Pulmonologist", 
        "Heart Disease": "Cardiologist", 
        "Hypertension": "Cardiologist", 
        "Diabetes": "Endocrinologist", 
        "Hypothyroidism": "Endocrinologist", 
        "Migraine": "Neurologist", 
        "Arthritis": "Rheumatologist", 
        "Hepatitis B": "Gastroenterologist", 
        "GERD": "Gastroenterologist", 
        "Peptic Ulcer Disease": "Gastroenterologist", 
        "Fungal Infection": "Dermatologist", 
        "Acne": "Dermatologist", 
        "Urinary Tract Infection": "Urologist", 
        "Chronic Kidney Disease": "Nephrologist", 
        "AIDS": "Infectious Disease Specialist", } 
DIET = { "Malaria": 
    { "eat": ["Papaya leaf juice",
              "Coconut water", 
              "Turmeric milk", 
              "Light khichdi",
              "Boiled vegetables"],
     "avoid": ["Spicy food", "Alcohol", 
               "Cold drinks", "Raw vegetables",
               "Oily food"], 
     "exercise": ["Complete bed rest",
                  "Light stretching after recovery",
                  "No strenuous activity"] }, 
    "Diabetes": { "eat": ["Whole grains",
                          "Leafy vegetables", 
                          "Legumes", "Lean protein",
                          "Low-GI fruits"], 
                 "avoid": ["Sugary drinks", 
                           "White rice", 
                           "Sweets", 
                           "Refined flour", 
                           "Processed foods"], 
                 "exercise": ["30-min daily walk",
                              "Resistance training", 
                              "Post-meal walking",
                              "Yoga"] }, 
    "Pneumonia": { "eat":
        ["Warm broths",
         "Honey lemon water",
         "Vitamin C fruits",
         "Ginger tea",
         "Garlic"], 
        "avoid": ["Cold foods", 
                  "Dairy products", 
                  "Alcohol", 
                  "Smoking", 
                  "Fried items"], 
        "exercise": ["Breathing exercises",
                     "Pursed-lip breathing", 
                     "Complete rest", 
                     "Steam inhalation"] },
    "Heart Disease": { "eat": ["Oats", 
                               "Salmon",
                               "Almonds", 
                               "Berries", 
                               "Leafy greens", 
                               "Olive oil"], 
                      "avoid": ["Saturated fats", 
                                "Processed foods",
                                "Excess salt", 
                                "Alcohol", 
                                "Red meat"], 
                      "exercise": ["Gentle yoga", 
                                   "Breathing exercises", 
                                   "Short walks", 
                                   "No heavy lifting"] }, 
    "default": { "eat": 
        ["Fresh fruits",
         "Vegetables",
         "Whole grains",
         "Lean protein",
         "Plenty of water"], 
        "avoid": ["Junk food", 
                  "Alcohol",
                  "Excess sugar",
                  "Processed foods"], 
        "exercise": ["20-min daily walk",
                     "Yoga",
                     "Deep breathing",
                     "Adequate sleep 7-8 hours"] } }
TRANSLATIONS = { "te":
    {"High": "అధిక ప్రమాదం",
     "Medium": "మధ్యస్థ ప్రమాదం",
     "Low": "తక్కువ ప్రమాదం"},
    "hi": {"High": "उच्च जोखिम",
           "Medium": "मध्यम जोखिम", 
           "Low": "कम जोखिम"}, 
    "en": {"High": "High Risk",
           "Medium": "Medium Risk", 
           "Low": "Low Risk"} } 
@router.post("/predict") 
def predict(data: dict): 
    symptoms = data.get("symptoms", []) 
    temperature = data.get("temperature", 98.6) 
    bp_systolic = data.get("bp_systolic", 120) 
    spo2 = data.get("spo2", 98) 
    lang = data.get("language", "en") 
    if len(symptoms) < 2: 
        return {"error": "Please select at least 2 symptoms"} 
    
    # Build binary vector 
    vec = [1 if s in symptoms else 0 for s in sym_cols] 
    proba = model.predict_proba([vec])[0] 
    # Top 3 predictions 
    top3_idx = np.argsort(proba)[-3:][::-1] 
    top3 = [ { "disease": le.inverse_transform([i])[0], 
              "confidence": round(float(proba[i]) * 100, 2), 
              "specialist": SPEC.get(le.inverse_transform([i])[0], "General Physician") } 
            for i in top3_idx ] 
    disease = top3[0]["disease"] 
    confidence = top3[0]["confidence"] 
    risk = RISK.get(disease, "Medium") 
    specialist = SPEC.get(disease, "General Physician") 
    diet = DIET.get(disease, DIET["default"]) 
    
    # Override risk if vitals are critical 
    vitals_alert = False 
    if temperature > 103 or spo2 < 94 or bp_systolic > 140: 
        risk = "High" 
        vitals_alert = True 
    # Multi-language risk label 
    risk_label = TRANSLATIONS.get(lang, TRANSLATIONS["en"]).get(risk, risk) 
    return { "disease": disease, 
            "risk": risk, 
            "risk_label": risk_label, 
            "confidence": confidence, 
            "specialist": specialist, 
            "top3": top3, 
            "diet": diet, 
            "vitals_alert": vitals_alert, 
            "algorithm": "RandomForest (200 trees)" }