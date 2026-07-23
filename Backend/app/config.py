import os
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "your_gemini_api_key_here")
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://your_db_user:password@your_host:5432/your_db")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
CLERK_ISSUER = os.getenv("CLERK_ISSUER", "")
