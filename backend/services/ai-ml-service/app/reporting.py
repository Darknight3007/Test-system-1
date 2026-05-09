from langchain_community.llms import Ollama
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain

# Initialize local LLM via Ollama
try:
    print("Initializing local LLM (Ollama - gemma) for reporting...")
    llm = Ollama(model="gemma")
except Exception as e:
    print(f"Failed to initialize Ollama for reporting: {e}")
    llm = None

def calculate_weighted_score(metrics: dict) -> float:
    """
    Calculates a weighted score for ranking based on multiple dimensions.
    """
    weights = {
        "avg_score": 0.4,
        "attendance_rate": 0.2,
        "consistency_score": 0.2,
        "engagement_score": 0.2
    }
    
    score = (
        metrics.get("avg_score", 0) * weights["avg_score"] +
        metrics.get("attendance_rate", 0) * weights["attendance_rate"] +
        metrics.get("consistency_score", 0) * weights["consistency_score"] +
        metrics.get("engagement_score", 0) * weights["engagement_score"]
    )
    return float(score)

# Prompt for AI Report Generation
report_prompt = PromptTemplate(
    input_variables=["student_name", "metrics", "weak_topics"],
    template="""
    You are an expert AI educational counselor.
    Generate a comprehensive progress report for the student based on the following metrics.
    Be encouraging but honest. Highlight strengths and areas for improvement.
    
    Student: {student_name}
    Metrics: {metrics}
    Weak Topics: {weak_topics}
    
    Structure the report as follows:
    1. Overall Performance Summary
    2. Strengths
    3. Areas for Improvement (specifically address the weak topics)
    4. Actionable Recommendations for Parents and Teachers
    """
)

def generate_ai_report(student_name: str, metrics: dict, weak_topics: list) -> str:
    if llm is None:
        return "Error: Local LLM (Ollama - gemma) not initialized. Please ensure Ollama is running locally with 'gemma'."
        
    chain = LLMChain(llm=llm, prompt=report_prompt)
    result = chain.run(student_name=student_name, metrics=str(metrics), weak_topics=str(weak_topics))
    return result
