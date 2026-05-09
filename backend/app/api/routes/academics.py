from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.models import AcademicRecord, Student, User
from app.schemas.schemas import AcademicRecordCreate, AcademicRecordResponse
from app.api.deps import get_current_user

router = APIRouter()

@router.post("/", response_model=AcademicRecordResponse)
def create_academic_record(
    record: AcademicRecordCreate, 
    db: Session = Depends(get_db)
):
    student = db.query(Student).filter(Student.id == record.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
        
    db_record = AcademicRecord(**record.model_dump())
    db.add(db_record)
    
    # Update student's overall academic score dynamically (simple average for MVP)
    avg_score = (record.maths + record.evs + record.sst + record.science + record.english + record.language) / 6.0
    student.academic_score = avg_score
    
    db.commit()
    db.refresh(db_record)
    return db_record

@router.get("/{student_id}", response_model=List[AcademicRecordResponse])
def get_academic_records(
    student_id: int, 
    db: Session = Depends(get_db)
):
    return db.query(AcademicRecord).filter(AcademicRecord.student_id == student_id).all()
