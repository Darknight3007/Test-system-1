import google.generativeai as genai
from app.core.config import settings
import json

class AIService:
    def __init__(self):
        if settings.GOOGLE_API_KEY:
            genai.configure(api_key=settings.GOOGLE_API_KEY)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
        else:
            self.model = None

    async def analyze_student_voice(self, transcript: str):
        if not self.model:
            # Fallback to mock if no API key
            return {
                "insights": ["AI API Key missing. Please configure GOOGLE_API_KEY."],
                "risk_level": "Unknown",
                "recommendations": ["Check backend configuration."]
            }

        prompt = f"""
        As an expert educational psychologist, analyze the following student observation transcript:
        "{transcript}"
        
        Provide a JSON response with exactly these fields:
        - insights: A list of 3-4 key behavioral or academic observations.
        - risk_level: One of "Low", "Medium", or "High".
        - recommendations: A list of 3 actionable steps for the teacher.
        
        Return ONLY valid JSON.
        """
        
        try:
            response = self.model.generate_content(prompt)
            # Basic JSON extraction from response text
            text = response.text
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]
            
            return json.loads(text.strip())
        except Exception as e:
            print(f"AI Analysis Error: {e}")
            return {
                "insights": ["Error processing AI request."],
                "risk_level": "Error",
                "recommendations": ["Try again later."]
            }

ai_service = AIService()
