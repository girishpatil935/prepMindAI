import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException
from core.database import get_db
from services.parser import (
    extract_text, extract_skills, extract_tech_stack,
    extract_projects, estimate_experience_years,
    calculate_role_suitability, calculate_depth_score,
)
from models.schemas import ResumeAnalysis

router = APIRouter()

ALLOWED_TYPES = {
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
}

@router.post("/upload", response_model=ResumeAnalysis)
async def upload_resume(file: UploadFile = File(...)):
    """
    Upload a resume PDF or DOCX.
    Returns parsed skills, projects, role suitability, and a session_id
    that must be passed to all subsequent endpoints.
    """
    # Validate file type
    if file.content_type not in ALLOWED_TYPES and not file.filename.endswith((".pdf", ".doc", ".docx")):
        raise HTTPException(status_code=400, detail="Only PDF, DOC, DOCX files are accepted.")

    file_bytes = await file.read()
    if len(file_bytes) > 5 * 1024 * 1024:  # 5MB limit
        raise HTTPException(status_code=400, detail="File too large. Max 5MB.")

    # Extract raw text
    try:
        raw_text = extract_text(file_bytes, file.filename)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Could not read file: {str(e)}")

    if len(raw_text.strip()) < 50:
        raise HTTPException(status_code=422, detail="Resume text too short or unreadable.")

    # NLP parsing
    skills           = extract_skills(raw_text)
    tech_stack       = extract_tech_stack(raw_text)
    projects         = extract_projects(raw_text)
    experience_years = estimate_experience_years(raw_text)
    role_suitability = calculate_role_suitability(raw_text)
    depth_score      = calculate_depth_score(skills, projects, experience_years)

    session_id = str(uuid.uuid4())

    analysis = ResumeAnalysis(
        session_id=session_id,
        raw_text=raw_text,
        skills=skills,
        projects=projects,
        experience_years=experience_years,
        tech_stack=tech_stack,
        role_suitability=role_suitability,
        depth_score=depth_score,
    )

    # Save to MongoDB
    db = get_db()
    await db.sessions.insert_one({
        "session_id": session_id,
        "resume": analysis.model_dump(),
        "questions": [],
        "answers": [],
        "scores": [],
    })

    return analysis
