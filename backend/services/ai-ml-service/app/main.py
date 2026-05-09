from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os

from app.pipeline import extract_text_from_pdf, chunk_text
from app.embeddings import generate_embeddings
from app.vector_store import add_vectors, search_vectors

app = FastAPI(title="InsightED AI/ML Service")

class IngestRequest(BaseModel):
    file_path: str
    subject: str = None
    chapter: str = None

class SearchRequest(BaseModel):
    query: str
    k: int = 5

@app.get("/")
def root():
    return {"message": "Welcome to InsightED AI/ML Service"}

@app.post("/rag/ingest")
def ingest_document(request: IngestRequest):
    if not os.path.exists(request.file_path):
        raise HTTPException(status_code=404, detail="File not found")
        
    print(f"Ingesting file: {request.file_path}")
    
    # 1. Extract text
    text = extract_text_from_pdf(request.file_path)
    
    # 2. Chunk text
    chunks = chunk_text(text)
    print(f"Created {len(chunks)} chunks.")
    
    # 3. Generate embeddings
    embeddings = generate_embeddings(chunks)
    
    # 4. Add to vector store
    ids = add_vectors(embeddings)
    
    return {
        "status": "success",
        "chunks_count": len(chunks),
        "ids": ids,
        "chunks": chunks,
        "subject": request.subject,
        "chapter": request.chapter
    }

@app.post("/rag/search")
def search_documents(request: SearchRequest):
    print(f"Searching for: {request.query}")
    
    # 1. Generate embedding for query
    query_embedding = generate_embeddings([request.query])
    
    # 2. Search vector store
    distances, ids = search_vectors(query_embedding, k=request.k)
    
    return {
        "status": "success",
        "distances": distances,
        "ids": ids
    }

# --- Analytics Endpoints ---

from app.analytics import calculate_engagement_score, calculate_consistency_score, detect_weak_topics

class ScoreRequest(BaseModel):
    attendance_rate: float
    reading_time_mins: int
    quiz_taken_count: int
    login_days_last_week: int
    assignment_completion_rate: float

class WeakTopicsRequest(BaseModel):
    test_scores: list[dict] # [{"topic": "Math", "score": 45}]

@app.post("/analytics/score")
def get_student_scores(request: ScoreRequest):
    eng_score = calculate_engagement_score(
        request.attendance_rate,
        request.reading_time_mins,
        request.quiz_taken_count
    )
    cons_score = calculate_consistency_score(
        request.login_days_last_week,
        request.assignment_completion_rate
    )
    return {
        "status": "success",
        "engagement_score": eng_score,
        "consistency_score": cons_score
    }

@app.post("/analytics/weak-topics")
def get_weak_topics(request: WeakTopicsRequest):
    weak_topics = detect_weak_topics(request.test_scores)
    return {
        "status": "success",
        "weak_topics": weak_topics
    }

# --- Prediction Endpoints ---

from app.prediction_engine import predict_risk, train_model

class PredictionRequest(BaseModel):
    attendance_rate: float
    reading_time_mins: int
    quiz_taken_count: int
    login_days_last_week: int
    assignment_completion_rate: float

@app.post("/predict/performance")
def predict_student_performance(request: PredictionRequest):
    features = {
        "attendance_rate": request.attendance_rate,
        "reading_time_mins": request.reading_time_mins,
        "quiz_taken_count": request.quiz_taken_count,
        "login_days_last_week": request.login_days_last_week,
        "assignment_completion_rate": request.assignment_completion_rate
    }
    result = predict_risk(features)
    return {
        "status": "success",
        "prediction": result
    }

@app.post("/predict/train")
def retrain_prediction_model():
    metrics = train_model()
    return {
        "status": "success",
        "message": "Model retrained successfully",
        "metrics": metrics
    }

# --- Question Generation Endpoints ---

from app.question_gen import generate_questions

class QuestionGenRequest(BaseModel):
    context: str
    question_type: str = "mcq"
    difficulty: str = "Medium"

@app.post("/rag/generate-questions")
def gen_questions(request: QuestionGenRequest):
    result = generate_questions(request.context, request.question_type, request.difficulty)
    return {
        "status": "success",
        "questions": result
    }

# --- Recommendation Endpoints ---

from app.recommendations import generate_recommendations

class RecommendationRequest(BaseModel):
    student_id: int
    weak_topics: list[str]
    avg_score: float

@app.post("/recommendations")
def get_recommendations(request: RecommendationRequest):
    result = generate_recommendations(request.student_id, request.weak_topics, request.avg_score)
    return {
        "status": "success",
        "recommendations": result
    }

# --- Ranking & Reporting Endpoints ---

from app.reporting import calculate_weighted_score, generate_ai_report

class RankRequest(BaseModel):
    metrics: dict

@app.post("/analytics/rank")
def get_student_rank_score(request: RankRequest):
    score = calculate_weighted_score(request.metrics)
    return {
        "status": "success",
        "weighted_score": score
    }

class ReportRequest(BaseModel):
    student_name: str
    metrics: dict
    weak_topics: list[str]

@app.post("/analytics/report")
def get_ai_student_report(request: ReportRequest):
    report = generate_ai_report(request.student_name, request.metrics, request.weak_topics)
    return {
        "status": "success",
        "report": report
    }
