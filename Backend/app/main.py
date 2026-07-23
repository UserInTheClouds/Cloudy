# pyrefly: ignore [missing-import]
from fastapi import FastAPI
# pyrefly: ignore [missing-import]
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router as api_router
from app.config import FRONTEND_URL
# pyrefly: ignore [missing-import]
import uvicorn
import os
# pyrefly: ignore [missing-import]
from clerk_backend_api import Clerk

app = FastAPI(title="Cloudy")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_methods=["*"],
    allow_headers=["*"],
)

clerk_client = Clerk(bearer_auth=os.getenv("CLERK_SECRET_KEY"))

app.include_router(api_router)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)