from fastapi import APIRouter, HTTPException
from core.database import get_db
from services.ai_service import generate_questions, evaluate_answer
from models.schemas import QuestionsResponse, AnswerRequest, AnswerScore

router = APIRouter()

@router.get("/questions/{session_id}", response_model=QuestionsResponse)
async def get_questions(session_id: str, num_questions: int = 8):
    """
    Generate personalized interview questions based on the parsed resume.
    Call this AFTER /api/resume/upload.
    """
    db = get_db()
    session = await db.sessions.find_one({"session_id": session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found. Upload resume first.")

    resume = session["resume"]

    # If questions already generated for this session, return cached
    if session.get("questions"):
        return QuestionsResponse(
            session_id=session_id,
            questions=session["questions"]
        )

    try:
        questions = generate_questions(
            skills=resume["skills"],
            projects=resume["projects"],
            tech_stack=resume["tech_stack"],
            experience_years=resume["experience_years"],
            num_questions=num_questions,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI question generation failed: {str(e)}")

    questions_data = [q.model_dump() for q in questions]

    # Cache questions in MongoDB
    await db.sessions.update_one(
        {"session_id": session_id},
        {"$set": {"questions": questions_data}}
    )

    return QuestionsResponse(session_id=session_id, questions=questions)


@router.post("/evaluate", response_model=AnswerScore)
async def evaluate(payload: AnswerRequest):
    """
    Evaluate a single answer. Returns scores + feedback.
    Call this after user answers each question.
    """
    db = get_db()
    session = await db.sessions.find_one({"session_id": payload.session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")

    # Get question type for better evaluation
    q_type = "Technical"
    for q in session.get("questions", []):
        if q["id"] == payload.question_id:
            q_type = q["type"]
            break

    try:
        score = evaluate_answer(
            question=payload.question,
            answer=payload.answer,
            q_type=q_type,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI evaluation failed: {str(e)}")

    # Save this answer + score to session
    answer_record = {
        "question_id": payload.question_id,
        "question": payload.question,
        "answer": payload.answer,
        "score": score.model_dump(),
    }

    await db.sessions.update_one(
        {"session_id": payload.session_id},
        {"$push": {"answers": answer_record}}
    )

    return score
