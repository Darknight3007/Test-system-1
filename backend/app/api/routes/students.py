from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.db.database import get_db
from app.models.models import Student, Intervention
from app.schemas.schemas import StudentCreate, StudentResponse, InterventionCreate, InterventionResponse
from app.api.deps import get_current_user
from app.models.models import User

router = APIRouter()

@router.get("/", response_model=List[StudentResponse])
def get_students(
    grade: Optional[str] = None,
    section: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Student)
    if grade and grade != "All":
        query = query.filter(Student.grade_class == grade)
    if section and section != "All":
        query = query.filter(Student.section == section)
    return query.order_by(Student.name).all()

@router.get("/filters")
def get_student_filters(db: Session = Depends(get_db)):
    grades = db.query(Student.grade_class).distinct().all()
    sections = db.query(Student.section).distinct().all()
    return {
        "grades": [g[0] for g in grades if g[0]],
        "sections": [s[0] for s in sections if s[0]]
    }

@router.post("/", response_model=StudentResponse)
def create_student(student: StudentCreate, db: Session = Depends(get_db)):
    db_student = Student(**student.model_dump())
    db.add(db_student)
    db.commit()
    db.refresh(db_student)
    return db_student

@router.get("/{student_id}", response_model=StudentResponse)
def get_student(student_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

@router.post("/{student_id}/interventions", response_model=InterventionResponse)
def create_intervention(student_id: int, intervention: InterventionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if intervention.student_id != student_id:
        raise HTTPException(status_code=400, detail="Student ID mismatch")
    db_intervention = Intervention(**intervention.model_dump())
    db.add(db_intervention)
    db.commit()
    db.refresh(db_intervention)
    return db_intervention

@router.get("/{student_id}/interventions", response_model=List[InterventionResponse])
def get_interventions(student_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Intervention).filter(Intervention.student_id == student_id).all()
