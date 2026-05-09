import numpy as np

def calculate_engagement_score(attendance_rate: float, reading_time_mins: int, quiz_taken_count: int) -> float:
    """
    Calculates a normalized engagement score between 0 and 100.
    """
    # Simple weighted average for demo/hackathon purposes
    # attendance_rate is between 0 and 1
    score = (attendance_rate * 40) + (min(reading_time_mins / 60, 1) * 30) + (min(quiz_taken_count / 5, 1) * 30)
    return round(score, 2)

def calculate_consistency_score(login_days_last_week: int, assignment_completion_rate: float) -> float:
    """
    Calculates a normalized consistency score between 0 and 100.
    """
    score = ((login_days_last_week / 7) * 50) + (assignment_completion_rate * 50)
    return round(score, 2)

def detect_weak_topics(test_scores: list[dict]) -> list[str]:
    """
    Identifies topics with average score below a threshold.
    test_scores: list of dicts like [{"topic": "Math", "score": 45}]
    """
    topic_scores = {}
    for entry in test_scores:
        topic = entry["topic"]
        score = entry["score"]
        if topic not in topic_scores:
            topic_scores[topic] = []
        topic_scores[topic].append(score)
        
    weak_topics = []
    for topic, scores in topic_scores.items():
        avg_score = np.mean(scores)
        if avg_score < 60: # Threshold for weak topic
            weak_topics.append(topic)
            
    return weak_topics
