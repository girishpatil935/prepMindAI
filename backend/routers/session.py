from fastapi import APIRouter, HTTPException
from datetime import datetime
from core.database import get_db
from services.ai_service import generate_final_report
from models.schemas import FinalReport

router = APIRouter()

@router.get("/report/{session_id}", response_model=FinalReport)
async def get_final_report(session_id: str):
    """
    Generate the final report after all questions are answered.
    Aggregates all scores, detects weaknesses, and builds a roadmap.
    """
    db = get_db()
    session = await db.sessions.find_one({"session_id": session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")

    answers = session.get("answers", [])
    if not answers:
        raise HTTPException(status_code=400, detail="No answers found. Complete the interview first.")

    # Return cached report if already generated
    if session.get("final_report"):
        return FinalReport(**session["final_report"])

    # Aggregate scores across all answers
    all_scores = [a["score"] for a in answers]
    avg = lambda key: int(sum(s[key] for s in all_scores) / len(all_scores))

    aggregated_scores = {
        "technical_accuracy": avg("technical_accuracy"),
        "clarity":            avg("clarity"),
        "confidence":         avg("confidence"),
        "depth":              avg("depth"),
    }
    overall = int(sum(aggregated_scores.values()) / 4)

    resume = session["resume"]

    try:
        weaknesses, roadmap = generate_final_report(
            all_scores=all_scores,
            skills=resume["skills"],
            experience_years=resume["experience_years"],
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Report generation failed: {str(e)}")

    report = FinalReport(
        session_id=session_id,
        overall_score=overall,
        scores=aggregated_scores,
        weaknesses=weaknesses,
        roadmap=roadmap,
        created_at=datetime.utcnow(),
    )

    # Cache final report
    await db.sessions.update_one(
        {"session_id": session_id},
        {"$set": {"final_report": report.model_dump(mode="json")}}
    )

    return report


@router.get("/{session_id}")
async def get_session(session_id: str):
    """Get full raw session data (useful for debugging or resuming)."""
    db = get_db()
    session = await db.sessions.find_one(
        {"session_id": session_id},
        {"_id": 0}   # exclude MongoDB's _id field
    )
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
    return session
