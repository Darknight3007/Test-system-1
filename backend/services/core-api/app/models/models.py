from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.db.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    is_active = Column(Boolean, default=True)

class Student(Base):
    __tablename__ = "students"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    roll_number = Column(String, index=True)
    school_id = Column(String, unique=True, index=True)
    grade_class = Column(String)
    section = Column(String)
    attendance_percentage = Column(Float, default=100.0)
    academic_score = Column(Float, default=0.0)
    participation_score = Column(Float, default=0.0)
    emotional_score = Column(Float, default=0.0)
    risk_level = Column(String, default="Low") # High, Medium, Low
    
    interventions = relationship("Intervention", back_populates="student")
    attendances = relationship("Attendance", back_populates="student")
    academics = relationship("AcademicRecord", back_populates="student")

class Classroom(Base):
    __tablename__ = "classrooms"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String) # e.g. "Math 101"
    teacher_id = Column(Integer, ForeignKey("users.id"))

class Schedule(Base):
    __tablename__ = "schedules"
    id = Column(Integer, primary_key=True, index=True)
    classroom_id = Column(Integer, ForeignKey("classrooms.id"))
    start_time = Column(DateTime)
    end_time = Column(DateTime)
    subject = Column(String)

class Attendance(Base):
    __tablename__ = "attendance"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    schedule_id = Column(Integer, ForeignKey("schedules.id"))
    date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    status = Column(String) # Present, Absent, Late
    
    student = relationship("Student", back_populates="attendances")

class Intervention(Base):
    __tablename__ = "interventions"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    type = Column(String) # Counseling, Parent Meeting, Academic Support
    notes = Column(Text)
    follow_up_date = Column(DateTime, nullable=True)
    
    student = relationship("Student", back_populates="interventions")

class UploadedFile(Base):
    __tablename__ = "uploaded_files"
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String)
    file_type = Column(String)
    upload_date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    ai_status = Column(String, default="Pending") # Pending, Completed
    ai_summary = Column(Text, nullable=True)

class VoiceNote(Base):
    __tablename__ = "voice_notes"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=True)
    upload_date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    transcript = Column(Text)
    ai_insights = Column(Text, nullable=True)

class AcademicRecord(Base):
    __tablename__ = "academic_records"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    maths = Column(Float, default=0.0)
    evs = Column(Float, default=0.0)
    sst = Column(Float, default=0.0)
    science = Column(Float, default=0.0)
    english = Column(Float, default=0.0)
    language = Column(Float, default=0.0)
    
    student = relationship("Student", back_populates="academics")

# --- New Models for Analytics and RAG ---

class Subject(Base):
    __tablename__ = "subjects"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)

class PDFChunk(Base):
    __tablename__ = "pdf_chunks"
    id = Column(Integer, primary_key=True, index=True)
    note_id = Column(Integer, ForeignKey("uploaded_files.id"), index=True)
    chunk_index = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)

class QuestionBank(Base):
    __tablename__ = "question_bank"
    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), index=True)
    topic = Column(String, index=True)
    difficulty = Column(String, index=True) # Easy, Medium, Hard
    content = Column(JSON, nullable=False) # Stores question, options, correct answer

class TestAttempt(Base):
    __tablename__ = "test_attempts"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), index=True)
    score = Column(Float, index=True)
    answers = Column(JSON) # Student answers vs correct answers
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class ActivityLog(Base):
    __tablename__ = "activity_logs"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), index=True)
    event_type = Column(String, index=True) # login, view_note, take_quiz
    metadata_json = Column(JSON) # Flexible event data
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)

class StudentRanking(Base):
    __tablename__ = "student_rankings"
    student_id = Column(Integer, ForeignKey("students.id"), primary_key=True)
    rank = Column(Integer, index=True)
    percentile = Column(Float)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class WeakTopicTracking(Base):
    __tablename__ = "weak_topic_tracking"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), index=True)
    topic = Column(String, index=True)
    confidence_score = Column(Float) # How sure the AI is that this is a weak topic
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
