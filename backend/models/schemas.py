from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

# ── Resume ──────────────────────────────────────────────
class ResumeAnalysis(BaseModel):
    session_id: str
    raw_text: str
    skills: list[str]
    projects: list[str]
    experience_years: float
    tech_stack: list[str]
    role_suitability: dict[str, int]   # e.g. {"Frontend": 85, "Backend": 60}
    depth_score: int                   # 0-100

# ── Questions ───────────────────────────────────────────
class Question(BaseModel):
    id: int
    type: str          # "Project" | "Technical" | "Behavioral" | "Problem Solving"
    question: str
    context: str       # why this question was generated (for transparency)

class QuestionsResponse(BaseModel):
    session_id: str
    questions: list[Question]

# ── Answer Evaluation ───────────────────────────────────
class AnswerRequest(BaseModel):
    session_id: str
    question_id: int
    question: str
    answer: str

class AnswerScore(BaseModel):
    technical_accuracy: int    # 0-100
    clarity: int               # 0-100
    confidence: int            # 0-100
    depth: int                 # 0-100
    filler_words: list[str]    # detected filler words
    feedback: str              # one paragraph AI feedback
    suggestion: str            # one specific improvement tip

# ── Session / Final Report ───────────────────────────────
class WeaknessItem(BaseModel):
    issue: str
    severity: str   # "high" | "medium" | "low"

class RoadmapItem(BaseModel):
    week: str
    task: str
    tag: str

class FinalReport(BaseModel):
    session_id: str
    overall_score: int
    scores: dict[str, int]          # averaged across all answers
    weaknesses: list[WeaknessItem]
    roadmap: list[RoadmapItem]
    created_at: datetime = Field(default_factory=datetime.utcnow)
