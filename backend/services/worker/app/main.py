from celery import Celery
import requests
from sqlalchemy import create_engine, Column, Integer, String, Text, ForeignKey, JSON
from sqlalchemy.orm import declarative_base, sessionmaker

# Celery setup
app = Celery('tasks', broker='redis://localhost:6379/0')

# DB Setup for Worker (pointing to core-api's database)
DB_PATH = "c:/Users/devil/Desktop/proj/Test-system-1/backend/services/core-api/insighted.db"
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Define PDFChunk model here to save data
# It must match the table name "pdf_chunks" in models.py!
class PDFChunk(Base):
    __tablename__ = "pdf_chunks"
    id = Column(Integer, primary_key=True, index=True)
    note_id = Column(Integer, index=True)
    chunk_index = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)
    subject = Column(String, index=True)
    chapter = Column(String, index=True)

@app.task(bind=True, max_retries=3, default_retry_delay=5)
def ingest_pdf(self, file_id: int, file_path: str, subject: str = None, chapter: str = None):
    print(f"Worker: Ingesting PDF {file_id} from {file_path}")
    
    # 1. Call AI service
    ai_service_url = "http://localhost:8001/rag/ingest"
    try:
        response = requests.post(ai_service_url, json={
            "file_path": file_path,
            "subject": subject,
            "chapter": chapter
        })
        response.raise_for_status()
        result = response.json()
        
        chunks = result["chunks"]
        
        # 2. Save chunks to database
        db = SessionLocal()
        try:
            for i, chunk_content in enumerate(chunks):
                db_chunk = PDFChunk(
                    note_id=file_id,
                    chunk_index=i,
                    content=chunk_content,
                    subject=subject,
                    chapter=chapter
                )
                db.add(db_chunk)
            db.commit()
            print(f"Worker: Saved {len(chunks)} chunks to database.")
        except Exception as e:
            db.rollback()
            print(f"Worker: Database error: {e}")
            raise self.retry(exc=e)
        finally:
            db.close()
            
    except requests.exceptions.RequestException as e:
        print(f"Worker: Failed to call AI service: {e}")
        raise self.retry(exc=e)
    except Exception as e:
        print(f"Worker: Unexpected error: {e}")
        return {"status": "failed", "error": str(e)}
        
    return {"status": "completed", "chunks_count": len(chunks)}

@app.task
def generate_personalized_test(student_id):
    print(f"Generating test for student {student_id}")
    return {"status": "completed", "test_id": "test-123"}

import json
import redis

# Redis client for caching
redis_client = redis.Redis(host='localhost', port=6379, db=1)

class Student(Base):
    __tablename__ = "students"
    id = Column(Integer, primary_key=True, index=True)
    performance_metadata = Column(JSON)

# --- Analytics Task ---

@app.task
def compute_student_features(student_id: int):
    print(f"Worker: Computing features for student {student_id}")
    
    # 1. Mocking the aggregated metrics for demo
    metrics = {
        "attendance_rate": 0.85,
        "reading_time_mins": 120,
        "quiz_taken_count": 4,
        "login_days_last_week": 5,
        "assignment_completion_rate": 0.9
    }
    
    # 2. Call AI service to get scores
    ai_service_url = "http://localhost:8001/analytics/score"
    try:
        response = requests.post(ai_service_url, json=metrics)
        response.raise_for_status()
        result = response.json()
        
        # Combine metrics and scores into a profile
        profile = {
            "metrics": metrics,
            "scores": {
                "engagement": result["engagement_score"],
                "consistency": result["consistency_score"]
            }
        }
        
        # 3. Save to Database (Profiling)
        db = SessionLocal()
        try:
            student = db.query(Student).filter(Student.id == student_id).first()
            if student:
                student.performance_metadata = profile
                db.commit()
                print(f"Worker: Saved profile to database for student {student_id}")
            else:
                print(f"Worker: Student {student_id} not found in database.")
        except Exception as e:
            db.rollback()
            print(f"Worker: Database error: {e}")
        finally:
            db.close()
            
        # 4. Save to Redis (Caching)
        try:
            redis_key = f"student_profile:{student_id}"
            redis_client.setex(redis_key, 3600, json.dumps(profile)) # Cache for 1 hour
            print(f"Worker: Cached profile in Redis for student {student_id}")
        except Exception as e:
            print(f"Worker: Redis error: {e}")
            
        return {
            "status": "success",
            "student_id": student_id,
            "profile": profile
        }
        
    except Exception as e:
        print(f"Worker: Failed to call AI service for analytics: {e}")
        return {"status": "failed", "error": str(e)}
