"""
Notes & Tests Route
====================
- GET  /notes/            → list all notes (for students to browse)
- GET  /notes/{id}/read   → get full text content of a note
- POST /notes/{id}/generate-questions → generate AI quiz from that note
- POST /tests/submit      → student submits test answers, scores saved
- GET  /tests/{student_id} → get a student's test history
- GET  /ranking/class     → class-wide ranking of all students
- GET  /ranking/student/{student_id} → individual student rank
- POST /ranking/compute   → recompute all rankings (teacher triggers)
"""
import httpx
import os
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime, timezone

from app.db.database import get_db
from app.models.models import (
    UploadedFile, PDFChunk, TestAttempt, Student,
    StudentRanking, WeakTopicTracking, ActivityLog, AcademicRecord
)

router = APIRouter()

AI_SERVICE_URL = os.getenv("AI_SERVICE_URL", "http://localhost:8001")


# ─────────────────────────────────────────────
# NOTES — Student reads teacher-uploaded notes
# ─────────────────────────────────────────────

@router.get("/")
def list_notes(db: Session = Depends(get_db)):
    """Returns all notes that have been successfully ingested by AI."""
    notes = (
        db.query(UploadedFile)
        .filter(UploadedFile.file_type.like("%pdf%"))
        .order_by(UploadedFile.upload_date.desc())
        .all()
    )
    return [
        {
            "id": n.id,
            "filename": n.filename,
            "upload_date": n.upload_date,
            "ai_status": n.ai_status,
            "summary": n.ai_summary
        }
        for n in notes
    ]


@router.get("/{note_id}/read")
def read_note_content(note_id: int, db: Session = Depends(get_db)):
    """Returns the full extracted text of a note (from PDF chunks)."""
    note = db.query(UploadedFile).filter(UploadedFile.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")

    chunks = (
        db.query(PDFChunk)
        .filter(PDFChunk.note_id == note_id)
        .order_by(PDFChunk.chunk_index)
        .all()
    )
    if not chunks:
        raise HTTPException(
            status_code=202,
            detail="Content is still being processed. Please try again shortly."
        )

    full_text = "\n\n".join(c.content for c in chunks)
    return {
        "note_id": note_id,
        "filename": note.filename,
        "content": full_text,
        "chunk_count": len(chunks)
    }


class QuizGenRequest(BaseModel):
    student_id: int
    question_type: str = "mcq"   # "mcq" or "descriptive"
    num_chunks: int = 3           # how many chunks to use as context


@router.post("/{note_id}/generate-questions")
def generate_questions_from_note(
    note_id: int,
    req: QuizGenRequest,
    db: Session = Depends(get_db)
):
    """
    Generates AI mock questions grounded in the teacher's PDF content.
    Difficulty is auto-adjusted based on student's average test score.
    """
    note = db.query(UploadedFile).filter(UploadedFile.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")

    # Get relevant text chunks from this note
    chunks = (
        db.query(PDFChunk)
        .filter(PDFChunk.note_id == note_id)
        .limit(req.num_chunks)
        .all()
    )
    if not chunks:
        raise HTTPException(status_code=404, detail="Note content not yet processed. Please try later.")

    context = " ".join(c.content for c in chunks)

    # Determine difficulty based on student's recent performance
    difficulty = "Medium"
    recent_tests = (
        db.query(TestAttempt)
        .filter(TestAttempt.student_id == req.student_id)
        .order_by(TestAttempt.created_at.desc())
        .limit(5)
        .all()
    )
    if recent_tests:
        avg_score = sum(t.score for t in recent_tests) / len(recent_tests)
        if avg_score > 80:
            difficulty = "Hard"
        elif avg_score < 50:
            difficulty = "Easy"

    # Call AI/ML service to generate questions
    try:
        response = httpx.post(
            f"{AI_SERVICE_URL}/rag/generate-questions",
            json={
                "context": context,
                "question_type": req.question_type,
                "difficulty": difficulty
            },
            timeout=60.0
        )
        response.raise_for_status()
        result = response.json()
    except httpx.ConnectError:
        raise HTTPException(
            status_code=503,
            detail="AI service unavailable. Make sure the AI/ML service is running on port 8001."
        )

    # Log the activity
    db.add(ActivityLog(
        student_id=req.student_id,
        event_type="generate_quiz",
        metadata_json={"note_id": note_id, "difficulty": difficulty, "type": req.question_type}
    ))
    db.commit()

    return {
        "note_id": note_id,
        "filename": note.filename,
        "difficulty": difficulty,
        "question_type": req.question_type,
        "questions": result.get("questions", "")
    }


# ─────────────────────────────────────────────
# TEST SUBMISSION — Student submits quiz answers
# ─────────────────────────────────────────────

class TestSubmitRequest(BaseModel):
    student_id: int
    note_id: Optional[int] = None
    score: float              # 0-100
    answers: dict             # {"q1": "A", "q2": "C", ...}
    total_questions: int = 3


@router.post("/tests/submit")
def submit_test(req: TestSubmitRequest, db: Session = Depends(get_db)):
    """
    Student submits their answers after taking a quiz.
    - Saves score to DB.
    - Updates student's academic_score.
    - Detects weak topics by calling AI analytics service.
    """
    student = db.query(Student).filter(Student.id == req.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Save attempt
    attempt = TestAttempt(
        student_id=req.student_id,
        score=req.score,
        answers=req.answers,
        created_at=datetime.now(timezone.utc)
    )
    db.add(attempt)

    # Update student's overall academic score (rolling average of last 5 tests)
    all_tests = (
        db.query(TestAttempt)
        .filter(TestAttempt.student_id == req.student_id)
        .order_by(TestAttempt.created_at.desc())
        .limit(5)
        .all()
    )
    scores = [t.score for t in all_tests] + [req.score]
    student.academic_score = round(sum(scores) / len(scores), 2)

    # Log activity
    db.add(ActivityLog(
        student_id=req.student_id,
        event_type="take_quiz",
        metadata_json={"score": req.score, "note_id": req.note_id}
    ))

    db.commit()
    db.refresh(attempt)

    # Update risk level based on score
    if req.score < 40:
        student.risk_level = "High"
    elif req.score < 65:
        student.risk_level = "Medium"
    else:
        student.risk_level = "Low"
    db.commit()

    return {
        "message": "Test submitted successfully",
        "attempt_id": attempt.id,
        "score": req.score,
        "student_avg": student.academic_score,
        "risk_level": student.risk_level
    }


@router.get("/tests/{student_id}")
def get_student_tests(student_id: int, db: Session = Depends(get_db)):
    """Returns test history for a student."""
    tests = (
        db.query(TestAttempt)
        .filter(TestAttempt.student_id == student_id)
        .order_by(TestAttempt.created_at.desc())
        .all()
    )
    return [
        {
            "attempt_id": t.id,
            "score": t.score,
            "answers": t.answers,
            "created_at": t.created_at
        }
        for t in tests
    ]


# ─────────────────────────────────────────────
# RANKING — Class-wide student ranking
# ─────────────────────────────────────────────

@router.post("/ranking/compute")
def compute_rankings(db: Session = Depends(get_db)):
    """
    Recomputes rankings for all students.
    Score = 40% academic + 20% attendance + 20% participation + 20% emotional.
    Calls AI/ML service for the weighted score calculation.
    """
    students = db.query(Student).all()
    if not students:
        raise HTTPException(status_code=404, detail="No students found.")

    scored = []
    for student in students:
        # Build metrics dict for each student
        metrics = {
            "avg_score": student.academic_score / 100.0,
            "attendance_rate": student.attendance_percentage / 100.0,
            "consistency_score": student.participation_score / 100.0,
            "engagement_score": student.emotional_score / 100.0
        }
        try:
            resp = httpx.post(
                f"{AI_SERVICE_URL}/analytics/rank",
                json={"metrics": metrics},
                timeout=10.0
            )
            resp.raise_for_status()
            weighted_score = resp.json().get("weighted_score", 0.0)
        except Exception:
            # Fallback: compute locally
            weighted_score = (
                metrics["avg_score"] * 0.4 +
                metrics["attendance_rate"] * 0.2 +
                metrics["consistency_score"] * 0.2 +
                metrics["engagement_score"] * 0.2
            )
        scored.append({"student": student, "score": weighted_score})

    # Sort descending by score
    scored.sort(key=lambda x: x["score"], reverse=True)

    # Upsert rankings
    total = len(scored)
    for rank_pos, entry in enumerate(scored, start=1):
        s = entry["student"]
        percentile = round((1 - (rank_pos - 1) / total) * 100, 1)

        existing = db.query(StudentRanking).filter(StudentRanking.student_id == s.id).first()
        if existing:
            existing.rank = rank_pos
            existing.percentile = percentile
            existing.updated_at = datetime.now(timezone.utc)
        else:
            db.add(StudentRanking(
                student_id=s.id,
                rank=rank_pos,
                percentile=percentile,
                updated_at=datetime.now(timezone.utc)
            ))
    db.commit()

    return {
        "message": f"Rankings computed for {total} students.",
        "rankings": [
            {
                "rank": i + 1,
                "student_id": e["student"].id,
                "name": e["student"].name,
                "score": round(e["score"] * 100, 2),
                "risk_level": e["student"].risk_level
            }
            for i, e in enumerate(scored)
        ]
    }


@router.get("/ranking/class")
def get_class_ranking(db: Session = Depends(get_db)):
    """Returns the current class-wide leaderboard."""
    rankings = (
        db.query(StudentRanking, Student)
        .join(Student, StudentRanking.student_id == Student.id)
        .order_by(StudentRanking.rank)
        .all()
    )

    if not rankings:
        raise HTTPException(
            status_code=404,
            detail="Rankings not yet computed. POST /notes/ranking/compute first."
        )

    return [
        {
            "rank": r.rank,
            "percentile": r.percentile,
            "student_id": s.id,
            "name": s.name,
            "grade_class": s.grade_class,
            "section": s.section,
            "academic_score": s.academic_score,
            "attendance_percentage": s.attendance_percentage,
            "risk_level": s.risk_level,
            "updated_at": r.updated_at
        }
        for r, s in rankings
    ]


@router.get("/ranking/student/{student_id}")
def get_student_ranking(student_id: int, db: Session = Depends(get_db)):
    """Returns rank + AI report for a single student."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    ranking = db.query(StudentRanking).filter(StudentRanking.student_id == student_id).first()

    # Get weak topics
    weak_records = db.query(WeakTopicTracking).filter(WeakTopicTracking.student_id == student_id).all()
    weak_topics = [w.topic for w in weak_records] if weak_records else []

    # Get AI prediction
    prediction = None
    try:
        resp = httpx.post(
            f"{AI_SERVICE_URL}/predict/performance",
            json={
                "attendance_rate": student.attendance_percentage / 100.0,
                "reading_time_mins": 60,
                "quiz_taken_count": db.query(TestAttempt).filter(TestAttempt.student_id == student_id).count(),
                "login_days_last_week": 5,
                "assignment_completion_rate": student.academic_score / 100.0
            },
            timeout=10.0
        )
        resp.raise_for_status()
        prediction = resp.json().get("prediction")
    except Exception:
        prediction = None

    # Get AI report
    ai_report = None
    try:
        metrics = {
            "avg_score": student.academic_score,
            "attendance_rate": student.attendance_percentage / 100.0,
            "consistency_score": student.participation_score,
            "engagement_score": student.emotional_score
        }
        resp = httpx.post(
            f"{AI_SERVICE_URL}/analytics/report",
            json={
                "student_name": student.name,
                "metrics": metrics,
                "weak_topics": weak_topics if weak_topics else ["General"]
            },
            timeout=30.0
        )
        resp.raise_for_status()
        ai_report = resp.json().get("report")
    except Exception:
        ai_report = "AI report unavailable (Ollama not running)."

    return {
        "student": {
            "id": student.id,
            "name": student.name,
            "grade_class": student.grade_class,
            "section": student.section,
            "academic_score": student.academic_score,
            "attendance_percentage": student.attendance_percentage,
            "risk_level": student.risk_level
        },
        "rank": ranking.rank if ranking else "Not ranked yet",
        "percentile": ranking.percentile if ranking else None,
        "weak_topics": weak_topics,
        "ai_prediction": prediction,
        "ai_report": ai_report
    }
