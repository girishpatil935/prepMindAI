import io
import re
import pdfplumber
from docx import Document

# ── Keyword bank for skill detection ────────────────────
SKILL_KEYWORDS = {
    "languages":     ["python", "javascript", "typescript", "java", "c++", "c#", "ruby", "go", "rust", "php", "swift", "kotlin", "r", "scala"],
    "frontend":      ["react", "next.js", "vue", "angular", "html", "css", "tailwind", "sass", "redux", "svelte"],
    "backend":       ["node.js", "express", "fastapi", "django", "flask", "spring", "rails", "laravel", "graphql", "rest api"],
    "databases":     ["mongodb", "postgresql", "mysql", "sqlite", "redis", "firebase", "supabase", "cassandra", "dynamodb"],
    "devops_cloud":  ["docker", "kubernetes", "aws", "gcp", "azure", "ci/cd", "github actions", "terraform", "nginx", "linux"],
    "ai_ml":         ["machine learning", "deep learning", "tensorflow", "pytorch", "scikit-learn", "nlp", "opencv", "pandas", "numpy"],
    "tools":         ["git", "github", "figma", "postman", "jira", "webpack", "vite", "jest", "cypress"],
}

ROLE_KEYWORDS = {
    "Frontend Dev":  ["react", "vue", "angular", "next.js", "html", "css", "tailwind", "ui", "ux"],
    "Backend Dev":   ["fastapi", "django", "node.js", "express", "rails", "rest api", "graphql", "microservices"],
    "Full Stack":    ["react", "node.js", "mongodb", "postgresql", "full stack", "fullstack"],
    "AI / ML Eng":   ["machine learning", "deep learning", "tensorflow", "pytorch", "nlp", "model", "dataset"],
    "DevOps":        ["docker", "kubernetes", "ci/cd", "aws", "terraform", "pipeline", "deployment"],
    "Mobile Dev":    ["react native", "flutter", "swift", "kotlin", "android", "ios"],
}

FILLER_WORDS = ["um", "uh", "like", "you know", "basically", "literally", "kind of", "sort of", "actually", "honestly"]

# ── Extractors ───────────────────────────────────────────
def extract_text_from_pdf(file_bytes: bytes) -> str:
    text = ""
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    return text.strip()

def extract_text_from_docx(file_bytes: bytes) -> str:
    doc = Document(io.BytesIO(file_bytes))
    return "\n".join([para.text for para in doc.paragraphs if para.text.strip()])

def extract_text(file_bytes: bytes, filename: str) -> str:
    fname = filename.lower()
    if fname.endswith(".pdf"):
        return extract_text_from_pdf(file_bytes)
    elif fname.endswith(".docx") or fname.endswith(".doc"):
        return extract_text_from_docx(file_bytes)
    else:
        # Try plain text fallback
        return file_bytes.decode("utf-8", errors="ignore")

# ── NLP Parsing ──────────────────────────────────────────
def extract_skills(text: str) -> list[str]:
    text_lower = text.lower()
    found = set()
    for category, keywords in SKILL_KEYWORDS.items():
        for kw in keywords:
            if kw in text_lower:
                found.add(kw.title())
    return sorted(list(found))

def extract_tech_stack(text: str) -> list[str]:
    """Same as skills but returns raw matched terms for the AI prompt."""
    text_lower = text.lower()
    stack = []
    all_techs = [kw for group in SKILL_KEYWORDS.values() for kw in group]
    for tech in all_techs:
        if tech in text_lower:
            stack.append(tech)
    return list(set(stack))

def extract_projects(text: str) -> list[str]:
    """
    Looks for lines that mention 'project', bullet points describing
    something built, or capitalized multi-word names.
    """
    projects = []
    lines = text.split("\n")
    project_indicators = ["built", "developed", "created", "designed", "implemented", "deployed", "clone", "app", "system", "platform", "tool"]
    for line in lines:
        line = line.strip()
        if len(line) > 10 and any(word in line.lower() for word in project_indicators):
            projects.append(line[:120])  # cap length
    return projects[:8]  # top 8

def estimate_experience_years(text: str) -> float:
    """Simple heuristic: count years mentioned near 'experience' or 'worked'."""
    matches = re.findall(r"(\d+)\+?\s*years?", text.lower())
    if matches:
        return float(max(int(m) for m in matches))
    # Fallback: count graduation year gap
    year_matches = re.findall(r"20(1[0-9]|2[0-4])", text)
    if len(year_matches) >= 2:
        years = sorted([int(y) for y in year_matches])
        return float(2024 - (2000 + years[0]))
    return 1.0  # default assumption

def calculate_role_suitability(text: str) -> dict[str, int]:
    text_lower = text.lower()
    scores = {}
    for role, keywords in ROLE_KEYWORDS.items():
        hits = sum(1 for kw in keywords if kw in text_lower)
        scores[role] = min(100, int((hits / len(keywords)) * 100) + 20)
    return dict(sorted(scores.items(), key=lambda x: x[1], reverse=True))

def calculate_depth_score(skills: list, projects: list, experience_years: float) -> int:
    skill_score = min(40, len(skills) * 3)
    project_score = min(30, len(projects) * 5)
    exp_score = min(30, int(experience_years * 8))
    return skill_score + project_score + exp_score

def detect_filler_words(text: str) -> list[str]:
    text_lower = text.lower()
    return [fw for fw in FILLER_WORDS if fw in text_lower]
