from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db
from app.models.models import Student

router = APIRouter()

@router.get("/dashboard")
def get_dashboard_analytics(db: Session = Depends(get_db)):
    total_students = db.query(Student).count()
    
    avg_attendance_result = db.query(func.avg(Student.attendance_percentage)).scalar()
    avg_attendance = round(avg_attendance_result, 1) if avg_attendance_result else 0.0

    avg_academic_result = db.query(func.avg(Student.academic_score)).scalar()
    avg_academic = round(avg_academic_result, 1) if avg_academic_result else 0.0

    # We mock the trend since we don't have historical data in this MVP schema
    return {
        "total_students": total_students,
        "total_students_trend": "+12",
        "total_classes": 124,
        "total_classes_trend": "+8",
        "avg_attendance": avg_attendance,
        "avg_attendance_trend": "+1.2%",
        "avg_academic": avg_academic,
        "avg_academic_trend": "+4.8%"
    }
