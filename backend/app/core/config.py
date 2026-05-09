from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "InsightED AI"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = "a_very_secret_key_for_hackathon_only_12345"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8 # 8 days
    
    # Database
    DATABASE_URL: str = "sqlite:///./insighted.db"

    # AI
    GOOGLE_API_KEY: str = ""

    model_config = SettingsConfigDict(env_file=".env")

settings = Settings()
