def generate_recommendations(student_id: int, weak_topics: list, avg_score: float) -> dict:
    """
    Generates personalized recommendations for a student based on their profile.
    
    Args:
        student_id: The ID of the student.
        weak_topics: A list of topics the student is weak in.
        avg_score: The student's average test score (0.0 to 1.0).
        
    Returns:
        A dictionary containing recommended materials and suggested difficulty.
    """
    recommendations = {
        "study_materials": [],
        "suggested_difficulty": "Medium",
        "action_plan": ""
    }
    
    # 1. Recommend materials based on weak topics
    # In production, this would query a database of materials tagged with topics.
    for topic in weak_topics:
        recommendations["study_materials"].append({
            "topic": topic,
            "title": f"Mastering {topic} - Core Concepts",
            "type": "Video" if "Math" in topic or "Physics" in topic else "PDF Reading"
        })
        
    # 2. Dynamic Difficulty Adjustment
    if avg_score > 0.8:
        recommendations["suggested_difficulty"] = "Hard"
        recommendations["action_plan"] = "You are performing exceptionally well! We recommend moving to advanced problems."
    elif avg_score < 0.5:
        recommendations["suggested_difficulty"] = "Easy"
        recommendations["action_plan"] = "Let's focus on building a strong foundation. We recommend starting with basic concepts."
    else:
        recommendations["suggested_difficulty"] = "Medium"
        recommendations["action_plan"] = "You are making steady progress. Keep practicing with standard problems."
        
    return recommendations
