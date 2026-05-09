from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Attendance, Schedule, Student
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()

class AttendanceMark(BaseModel):
    student_id: int
    schedule_id: int
    status: str

@router.post("/mark")
def mark_attendance(
    data: AttendanceMark,
    db: Session = Depends(get_db)
):
    attendance = Attendance(
        student_id=data.student_id,
        schedule_id=data.schedule_id,
        status=data.status
    )
    db.add(attendance)
    
    # Update student's attendance percentage
    student = db.query(Student).filter(Student.id == data.student_id).first()
    if student:
        all_attendance = db.query(Attendance).filter(Attendance.student_id == data.student_id).all()
        present_count = len([a for a in all_attendance if a.status == 'Present'])
        total_count = len(all_attendance)
        if total_count > 0:
            student.attendance_percentage = (present_count / total_count) * 100.0
            
    db.commit()
    db.refresh(attendance)
    return attendance

@router.get("/student/{student_id}")
def get_student_attendance(
    student_id: int,
    db: Session = Depends(get_db)
):
    return db.query(Attendance).filter(Attendance.student_id == student_id).all()
