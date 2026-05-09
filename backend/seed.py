from app.db.database import SessionLocal, engine, Base
from app.models.models import Student, User, AcademicRecord, Attendance, Schedule, Classroom
from datetime import datetime, timedelta
import random

def seed_db():
    # Create tables
    Base.metadata.drop_all(bind=engine) # Clear everything for a fresh demo
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    # Create a teacher
    teacher = User(
        email="teacher@insighted.ai",
        hashed_password="password123",
        full_name="Dr. Jenkins"
    )
    db.add(teacher)
    db.commit()

    # Lists for random names
    first_names = ["Arjun", "Aditi", "Rohan", "Sanya", "Vikram", "Neha", "Ishaan", "Priya", "Rahul", "Anjali", "Kabir", "Zara", "Aarav", "Meera", "Yash", "Kavya", "Deepak", "Ritu", "Sameer", "Simran"]
    last_names = ["Sharma", "Verma", "Gupta", "Malhotra", "Kapoor", "Singh", "Joshi", "Mehta", "Reddy", "Patel", "Das", "Nair"]

    classes = ["10th", "11th", "12th"]
    sections = ["A", "B"] # Two sections per grade
    
    print("Generating demo students with class-specific roll numbers and alphabetical sorting...")
    
    all_students_objects = []
    
    for grade in classes:
        for section in sections:
            # Generate 10 students per class-section
            student_names = []
            for _ in range(10):
                name = f"{random.choice(first_names)} {random.choice(last_names)}"
                student_names.append(name)
            
            # Sort names alphabetically for this specific class
            student_names.sort()
            
            for i, name in enumerate(student_names, 1):
                roll_no = str(i) # Simple 1, 2, 3... system
                
                # Random initial stats
                attendance_pct = round(random.uniform(70, 98), 1)
                academic_sc = round(random.uniform(50, 95), 1)
                
                student = Student(
                    name=name,
                    roll_number=roll_no,
                    grade_class=grade,
                    section=section,
                    attendance_percentage=attendance_pct,
                    academic_score=academic_sc,
                    risk_level="Low" if academic_sc > 70 else "Medium" if academic_sc > 50 else "High"
                )
                db.add(student)
                all_students_objects.append(student)
    
    db.commit() # Commit to get IDs

    # Add Academic Records
    print("Generating academic history for all classes...")
    for student in all_students_objects:
        for month in range(1, 3): # 2 months of data
            record = AcademicRecord(
                student_id=student.id,
                date=datetime.now() - timedelta(days=30*month),
                maths=round(random.uniform(student.academic_score - 10, min(100, student.academic_score + 10)), 1),
                science=round(random.uniform(student.academic_score - 10, min(100, student.academic_score + 10)), 1),
                english=round(random.uniform(student.academic_score - 10, min(100, student.academic_score + 10)), 1),
                sst=round(random.uniform(student.academic_score - 10, min(100, student.academic_score + 10)), 1),
                evs=round(random.uniform(student.academic_score - 10, min(100, student.academic_score + 10)), 1),
                language=round(random.uniform(student.academic_score - 10, min(100, student.academic_score + 10)), 1)
            )
            db.add(record)
    
    db.commit()

    print(f"Successfully seeded {len(all_students_objects)} students with alphabetical sorting and per-class roll numbers!")
    db.close()

if __name__ == "__main__":
    seed_db()
