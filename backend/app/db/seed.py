import sys
import os
import random

# Add the parent directory to sys.path so we can import app modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from app.db.database import engine, Base, SessionLocal
from app.models.models import User, Student, Classroom, Attendance, Schedule, Intervention, AcademicRecord
from app.core.security import get_password_hash
from datetime import datetime, timedelta, timezone

def seed_db():
    print("Clearing and creating tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    print("Seeding Teacher...")
    teacher = User(
        email="teacher@insighted.com", 
        hashed_password=get_password_hash("password123"), 
        full_name="Dr. Sarah Jenkins"
    )
    db.add(teacher)
    db.commit()

    print("Seeding 20 Students...")
    names = [
        "Aarav Sharma", "Aditi Rao", "Arjun Singh", "Ananya Gupta", "Bhavya Patel",
        "Chaitanya Reddy", "Deepika Padukone", "Ishaan Khatter", "Janhvi Kapoor", "Karan Johar",
        "Kiara Advani", "Manoj Bajpayee", "Nora Fatehi", "Pankaj Tripathi", "Radhika Apte",
        "Ranbir Kapoor", "Sara Ali Khan", "Sushant Singh", "Taapsee Pannu", "Varun Dhawan"
    ]
    
    students = []
    for i in range(20):
        student = Student(
            name=names[i],
            grade_class="10th Grade",
            section="A" if i < 10 else "B",
            attendance_percentage=random.uniform(60, 100),
            academic_score=random.uniform(40, 98),
            participation_score=random.uniform(30, 95),
            emotional_score=random.uniform(40, 90),
            risk_level=random.choice(["High", "Medium", "Low"])
        )
        students.append(student)
        db.add(student)
    
    db.commit()
    
    print("Seeding Academic Records and Attendance...")
    for student in students:
        # Add 3 academic records (simulating 3 terms)
        for term in range(1, 4):
            record = AcademicRecord(
                student_id=student.id,
                maths=random.uniform(40, 100),
                evs=random.uniform(40, 100),
                sst=random.uniform(40, 100),
                science=random.uniform(40, 100),
                english=random.uniform(40, 100),
                language=random.uniform(40, 100),
                date=datetime.now(timezone.utc) - timedelta(days=term*30)
            )
            db.add(record)
        
        # Add some attendance records for the last 5 days
        for day in range(5):
            status = random.choices(["Present", "Absent", "Late"], weights=[80, 10, 10])[0]
            attn = Attendance(
                student_id=student.id,
                schedule_id=1,
                date=datetime.now(timezone.utc) - timedelta(days=day),
                status=status
            )
            db.add(attn)

    db.commit()
    print("Seeding completed successfully with 20 students and history!")
    db.close()

if __name__ == "__main__":
    seed_db()
