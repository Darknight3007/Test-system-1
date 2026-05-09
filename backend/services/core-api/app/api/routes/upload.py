import os
import shutil
import httpx
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import Optional

from app.db.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, UploadedFile, VoiceNote, PDFChunk

router = APIRouter()

# Directory to save uploaded PDFs on disk
UPLOAD_DIR = "uploads/notes"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# AI/ML service URL
AI_SERVICE_URL = os.getenv("AI_SERVICE_URL", "http://localhost:8001")


def ingest_pdf_background(file_path: str, file_id: int, subject: str, db_session_factory):
    """
    Background task: sends the saved PDF to the AI/ML service for RAG ingestion.
    Updates the UploadedFile record status when done.
    """
    try:
        response = httpx.post(
            f"{AI_SERVICE_URL}/rag/ingest",
            json={"file_path": file_path, "subject": subject},
            timeout=120.0
        )
        response.raise_for_status()
        data = response.json()

        # Store chunks in DB for audit/search
        with db_session_factory() as db:
            file_record = db.query(UploadedFile).filter(UploadedFile.id == file_id).first()
            if file_record:
                chunks = data.get("chunks", [])
                for idx, chunk_text in enumerate(chunks):
                    db.add(PDFChunk(note_id=file_id, chunk_index=idx, content=chunk_text))
                file_record.ai_status = "Completed"
                file_record.ai_summary = f"Ingested {len(chunks)} chunks into vector store."
                db.commit()
    except Exception as e:
        print(f"[BG] Ingestion failed for file {file_id}: {e}")
        try:
            with db_session_factory() as db:
                file_record = db.query(UploadedFile).filter(UploadedFile.id == file_id).first()
                if file_record:
                    file_record.ai_status = "Failed"
                    db.commit()
        except Exception:
            pass


@router.post("/document")
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    subject: Optional[str] = Form("General"),
    student_id: Optional[int] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Teacher uploads a PDF note.
    1. Saves file to disk.
    2. Records metadata in DB.
    3. Triggers AI/ML ingestion in background (RAG pipeline).
    """
    if not file.filename.lower().endswith((".pdf", ".txt", ".doc", ".docx")):
        raise HTTPException(status_code=400, detail="Only PDF, TXT, DOC, DOCX files are supported.")

    # Save file to disk
    safe_name = file.filename.replace(" ", "_")
    save_path = os.path.join(UPLOAD_DIR, safe_name)
    with open(save_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # Save metadata to DB
    file_record = UploadedFile(
        filename=file.filename,
        file_type=file.content_type or "application/octet-stream",
        ai_status="Pending",
        ai_summary=None
    )
    db.add(file_record)
    db.commit()
    db.refresh(file_record)

    # Trigger background RAG ingestion
    from app.db.database import SessionLocal
    background_tasks.add_task(
        ingest_pdf_background,
        save_path,
        file_record.id,
        subject,
        SessionLocal
    )

    return {
        "message": "File uploaded. AI ingestion started in background.",
        "file_id": file_record.id,
        "filename": file_record.filename,
        "ai_status": file_record.ai_status
    }


@router.get("/documents")
async def get_documents(db: Session = Depends(get_db)):
    """Returns all uploaded documents with their AI ingestion status."""
    files = db.query(UploadedFile).order_by(UploadedFile.upload_date.desc()).all()
    return files


@router.get("/documents/{file_id}/chunks")
async def get_document_chunks(file_id: int, db: Session = Depends(get_db)):
    """Returns the text chunks extracted from a specific document."""
    chunks = db.query(PDFChunk).filter(PDFChunk.note_id == file_id).order_by(PDFChunk.chunk_index).all()
    if not chunks:
        raise HTTPException(status_code=404, detail="No chunks found. File may still be processing.")
    return {"file_id": file_id, "chunk_count": len(chunks), "chunks": [c.content for c in chunks]}


@router.post("/voice")
async def upload_voice(
    file: UploadFile = File(...),
    student_id: Optional[int] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Accepts a voice note and mocks speech-to-text transcription."""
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
