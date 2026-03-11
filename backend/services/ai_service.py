import json
import anthropic
from core.database import settings
from models.schemas import Question, AnswerScore, WeaknessItem, RoadmapItem

client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)

# ── Question Generation ──────────────────────────────────
def generate_questions(
    skills: list[str],
    projects: list[str],
    tech_stack: list[str],
    experience_years: float,
    num_questions: int = 8,
) -> list[Question]:

    skills_str   = ", ".join(skills[:12])
    projects_str = "\n".join(f"- {p}" for p in projects[:5])
    stack_str    = ", ".join(tech_stack[:10])

    prompt = f"""
You are a senior technical interviewer. Based on this candidate's resume data, generate exactly {num_questions} interview questions.

CANDIDATE PROFILE:
- Skills: {skills_str}
- Tech Stack: {stack_str}
- Experience: ~{experience_years} years
- Projects:
{projects_str}

QUESTION MIX (strictly follow this ratio):
- 40% Project-based (ask about specific projects listed above)
- 30% Technical depth (go deep on their tech stack)
- 20% Behavioral (STAR-format situations)
- 10% Problem-solving / system design

RULES:
- Every project-based question must reference a SPECIFIC project from the list above
- Technical questions must reference their ACTUAL tech stack, not generic tech
- Do NOT ask generic questions like "Tell me about yourself"
- Make questions progressively harder

Respond ONLY with a valid JSON array, no markdown, no explanation:
[
  {{
    "id": 1,
    "type": "Project",
    "question": "...",
    "context": "Based on [project name] in resume"
  }},
  ...
]
"""

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=2000,
        messages=[{"role": "user", "content": prompt}]
    )

    raw = response.content[0].text.strip()
    # Strip markdown fences if present
    raw = raw.replace("```json", "").replace("```", "").strip()

    data = json.loads(raw)
    return [Question(**q) for q in data]


# ── Answer Evaluation ────────────────────────────────────
def evaluate_answer(question: str, answer: str, q_type: str) -> AnswerScore:

    prompt = f"""
You are an expert interview coach evaluating a candidate's answer.

QUESTION TYPE: {q_type}
QUESTION: {question}
CANDIDATE'S ANSWER: {answer}

Evaluate this answer and respond ONLY with valid JSON (no markdown):
{{
  "technical_accuracy": <0-100 integer>,
  "clarity": <0-100 integer>,
  "confidence": <0-100 integer>,
  "depth": <0-100 integer>,
  "filler_words": ["list", "of", "filler", "words", "detected"],
  "feedback": "One paragraph (3-4 sentences) of constructive feedback on what was good and what was lacking.",
  "suggestion": "One specific, actionable improvement tip for this answer."
}}

SCORING GUIDE:
- technical_accuracy: Is the technical content correct? Did they miss key concepts?
- clarity: Was the answer well-structured and easy to follow?
- confidence: Did the answer sound decisive and confident, or vague and hesitant?
- depth: Did they go beyond surface level? Did they explain WHY, not just WHAT?
"""

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=800,
        messages=[{"role": "user", "content": prompt}]
    )

    raw = response.content[0].text.strip()
    raw = raw.replace("```json", "").replace("```", "").strip()

    data = json.loads(raw)
    return AnswerScore(**data)


# ── Final Report Generation ───────────────────────────────
def generate_final_report(
    all_scores: list[dict],
    skills: list[str],
    experience_years: float,
) -> tuple[list[WeaknessItem], list[RoadmapItem]]:

    scores_str = json.dumps(all_scores, indent=2)
    skills_str = ", ".join(skills[:10])

    prompt = f"""
You are a career coach. Based on these interview performance scores, generate a weakness report and improvement roadmap.

SKILLS: {skills_str}
EXPERIENCE: ~{experience_years} years
ANSWER SCORES:
{scores_str}

Respond ONLY with valid JSON (no markdown):
{{
  "weaknesses": [
    {{"issue": "Specific weakness description", "severity": "high"}},
    {{"issue": "...", "severity": "medium"}},
    {{"issue": "...", "severity": "low"}}
  ],
  "roadmap": [
    {{"week": "Week 1", "task": "Specific actionable task", "tag": "Topic"}},
    {{"week": "Week 2", "task": "...", "tag": "..."}},
    {{"week": "Week 3", "task": "...", "tag": "..."}},
    {{"week": "Week 4", "task": "Full reassessment mock interview", "tag": "Reassess"}}
  ]
}}

Make weaknesses SPECIFIC to the actual scores, not generic.
Make roadmap tasks SPECIFIC to their skill gaps, not generic advice.
"""

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1200,
        messages=[{"role": "user", "content": prompt}]
    )

    raw = response.content[0].text.strip()
    raw = raw.replace("```json", "").replace("```", "").strip()

    data = json.loads(raw)
    weaknesses = [WeaknessItem(**w) for w in data["weaknesses"]]
    roadmap    = [RoadmapItem(**r) for r in data["roadmap"]]
    return weaknesses, roadmap
