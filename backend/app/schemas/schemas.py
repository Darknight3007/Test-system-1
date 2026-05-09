from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: str

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

# Student Schemas
class StudentBase(BaseModel):
    name: str
    roll_number: str
    grade_class: str
    section: str

class StudentCreate(StudentBase):
    pass

class StudentResponse(StudentBase):
    id: int
    attendance_percentage: float
    academic_score: float
    participation_score: float
    emotional_score: float
    risk_level: str

    class Config:
        from_attributes = True

# Intervention Schemas
class InterventionCreate(BaseModel):
    student_id: int
    type: str
    notes: str
    follow_up_date: Optional[datetime] = None

class InterventionResponse(InterventionCreate):
    id: int
    date: datetime

    class Config:
        from_attributes = True

# Academic Schemas
class AcademicRecordCreate(BaseModel):
    student_id: int
    maths: float
    evs: float
    sst: float
    science: float
    english: float
    language: float

class AcademicRecordResponse(AcademicRecordCreate):
    id: int
    date: datetime

    class Config:
        from_attributes = True

# Voice Note Schemas
class VoiceNoteCreate(BaseModel):
    student_id: Optional[int] = None
    transcript: str
    ai_insights: Optional[str] = None

class VoiceNoteResponse(VoiceNoteCreate):
    id: int
    upload_date: datetime

    class Config:
        from_attributes = True
