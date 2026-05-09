from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from app.db.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, UploadedFile, VoiceNote

router = APIRouter()

@router.post("/document")
async def upload_document(
    file: UploadFile = File(...),
    student_id: Optional[int] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # In a real app, save file to S3/Cloud Storage. Here we just mock it.
    file_record = UploadedFile(
        filename=file.filename,
        file_type=file.content_type,
        ai_status="Pending"
    )
    db.add(file_record)
    db.commit()
    db.refresh(file_record)
    
    return {
        "message": "File uploaded successfully",
        "file_id": file_record.id,
        "filename": file_record.filename
    }

@router.get("/documents")
async def get_documents(db: Session = Depends(get_db)):
    files = db.query(UploadedFile).all()
    return files

@router.post("/voice")
async def upload_voice(
    file: UploadFile = File(...),
    student_id: Optional[int] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Mocking speech-to-text
    mock_transcript = "Ravi seems distracted during mathematics class and has become less interactive recently."
    
    voice_record = VoiceNote(
        student_id=student_id,
        transcript=mock_transcript
    )
    db.add(voice_record)
    db.commit()
    db.refresh(voice_record)
    
    return {
        "message": "Voice note processed successfully",
        "voice_id": voice_record.id,
        "transcript": mock_transcript
    }
