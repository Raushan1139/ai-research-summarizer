import os
from pydantic import BaseModel

class Settings(BaseModel):
    PROJECT_NAME: str = "PaperMind AI Inference Engine"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api/v1"
    
    # MongoDB
    MONGODB_URI: str = os.getenv("MONGODB_URI", "mongodb://localhost:27017/papermind")
    MONGODB_DB_NAME: str = os.getenv("MONGODB_DB_NAME", "papermind")
    
    # Model Config
    DEFAULT_MODEL_MODE: str = os.getenv("DEFAULT_AI_PROVIDER", "mock")
    EMBEDDING_DIMENSION: int = 384
    
    # Thresholds
    ABSTAIN_SIMILARITY_THRESHOLD: float = 0.60
    CITATION_MATCH_THRESHOLD: float = 0.85

settings = Settings()
