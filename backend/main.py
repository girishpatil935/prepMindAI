from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import resume, interview, session
from core.database import connect_db, disconnect_db

app = FastAPI(
    title="PrepMind AI API",
    description="AI-powered resume-based mock interview backend",
    version="1.0.0"
)

# Allow React frontend to talk to this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # React dev ports
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connect/disconnect on startup/shutdown
app.add_event_handler("startup", connect_db)
app.add_event_handler("shutdown", disconnect_db)

# Routers
app.include_router(resume.router,    prefix="/api/resume",    tags=["Resume"])
app.include_router(interview.router, prefix="/api/interview", tags=["Interview"])
app.include_router(session.router,   prefix="/api/session",   tags=["Session"])

@app.get("/")
def root():
    return {"message": "PrepMind AI backend is running 🚀"}
