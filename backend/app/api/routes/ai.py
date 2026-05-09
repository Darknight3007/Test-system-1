from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
import asyncio
from typing import Optional

from app.db.database import get_db
from app.models.models import Student
from app.api.deps import get_current_user
from app.models.models import User, VoiceNote
from app.services.ai_service import ai_service
from app.schemas.schemas import VoiceNoteCreate, VoiceNoteResponse
import json

router = APIRouter()

@router.post("/save-voice-note", response_model=VoiceNoteResponse)
def save_voice_note(
    note: VoiceNoteCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    db_note = VoiceNote(**note.model_dump())
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return db_note

class AIAnalyzeRequest(BaseModel):
    student_id: Optional[int] = None
    type: str # "report", "voice", "attendance", "overall"
    text_content: Optional[str] = None

class AIAnalyzeResponse(BaseModel):
    insights: list[str]
    risk_level: str
    recommendations: list[str]

@router.post("/analyze-student", response_model=AIAnalyzeResponse)
async def analyze_student(request: AIAnalyzeRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if request.type == "voice" and request.text_content:
        analysis = await ai_service.analyze_student_voice(request.text_content)
        return AIAnalyzeResponse(**analysis)
    
    # Simulate AI processing delay for other types
    await asyncio.sleep(2)
    
    # Mock AI Responses for other types (to be implemented later)
    if request.type == "voice":
        # ... existing mock logic if no text_content ...
        return AIAnalyzeResponse(
            insights=[
                "Detected emotional stress in voice tone.",
                "Student shows signs of disengagement.",
                "Participation decline in recent weeks."
            ],
            risk_level="Medium",
            recommendations=[
                "Schedule a 1-on-1 counseling session.",
                "Involve parents if behavior persists.",
                "Provide alternative ways to participate in class."
            ]
        )
    elif request.type == "report":
        return AIAnalyzeResponse(
            insights=[
                "Math scores have declined by 15% over the last term.",
                "Struggling with advanced calculus concepts."
            ],
            risk_level="High",
            recommendations=[
                "Assign a peer tutor.",
                "Recommend after-school math help."
            ]
        )
    
    # Default response
    return AIAnalyzeResponse(
        insights=[
            "Attendance is consistent.",
            "Academic performance is stable."
        ],
        risk_level="Low",
        recommendations=["Continue monitoring."]
    )
