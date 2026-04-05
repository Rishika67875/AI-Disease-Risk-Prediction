from fastapi import FastAPI 
from fastapi.middleware.cors import CORSMiddleware 
from routes.predict import router as predict_router 
from routes.doctors import router as doctors_router 
from routes.chatbot import router as chatbot_router 
from routes.report import router as report_router 
from routes.alert import router as alert_router 
app = FastAPI( title="AI Disease Risk Prediction & Recommendation System", version="2.0" ) 
app.add_middleware( CORSMiddleware, allow_origins=["http://localhost:3000"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"], ) 
app.include_router(predict_router, prefix="/api") 
app.include_router(doctors_router, prefix="/api") 
app.include_router(chatbot_router, prefix="/api") 
app.include_router(report_router, prefix="/api") 
app.include_router(alert_router, prefix="/api") 
@app.get("/") 
def root(): 
    return { "message": "AI Disease Risk Prediction API is running!", "docs": "http://localhost:8000/docs", "version": "2.0" }