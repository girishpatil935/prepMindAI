# PrepMind AI

> **AI-Powered Resume-Based Mock Interview Platform**

PrepMind AI is a full-stack web application designed to help students prepare for technical interviews through **resume-aware, personalized mock interviews**.

Instead of asking generic interview questions, PrepMind AI analyzes a candidate's actual resume, identifies their skills, projects, technologies, experience, and suitable roles, and then uses that information to create a personalized interview experience.

---

## 📌 Project Overview

### The Problem

Many students, especially from Tier 2/3 colleges, face challenges such as:

- Limited access to quality mock interview practice
- Generic interview questions that are not tailored to their profile
- Lack of personalized feedback
- No structured improvement roadmap
- Difficulty practicing questions related to their own projects and technology stack

### The Solution

PrepMind AI follows this workflow:

```text
Resume Upload
     ↓
Resume Parsing & Analysis
     ↓
Skills / Projects / Tech Stack Extraction
     ↓
Personalized Interview Generation
     ↓
Live Mock Interview
     ↓
AI Answer Evaluation
     ↓
Scoring & Feedback
     ↓
Weakness Analysis
     ↓
Personalized 4-Week Roadmap
```

The core idea is simple:

> **Your resume becomes the context for your interviewer.**

---

## ✨ Key Features

### 📄 Resume Intelligence

- Upload PDF or DOCX resumes
- Extract resume text automatically
- Detect skills and technologies
- Identify projects using action-verb patterns
- Estimate experience from resume text
- Calculate a resume depth score
- Calculate role suitability across different technical roles

### 🤖 AI-Powered Interview Generation

PrepMind AI uses the Anthropic Claude API to generate **8 personalized interview questions**.

The question distribution is:

| Question Type | Percentage | Purpose |
|---|---:|---|
| Project-Based | 40% | Questions about projects mentioned in the resume |
| Technical Depth | 30% | Questions based on the candidate's actual tech stack |
| Behavioral | 20% | STAR-format behavioral questions |
| Problem Solving / System Design | 10% | Reasoning and design-oriented questions |

Generated questions are cached in MongoDB to prevent unnecessary regeneration when the interview page is refreshed.

### 🧠 AI Answer Evaluation

Each candidate answer is evaluated across four dimensions:

- **Technical Accuracy**
- **Clarity**
- **Confidence**
- **Depth**

The system also detects filler words such as:

```text
um
uh
like
basically
literally
```

Along with scores, the AI generates:

- Specific feedback
- Improvement suggestions
- Performance insights

### 📊 Final Interview Report

After the interview, PrepMind AI:

- Aggregates the candidate's scores
- Calculates the overall performance
- Identifies weaknesses based on actual low scores
- Generates a personalized **4-week improvement roadmap**
- Stores the completed report for later access

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React + Vite | User interface and interview flow |
| Backend | Python + FastAPI | REST API, business logic, AI orchestration |
| Database | MongoDB Atlas | Sessions, resumes, questions, answers and reports |
| AI / LLM | Anthropic Claude API | Question generation, answer evaluation and roadmap |
| Resume Parsing | pdfplumber + python-docx | PDF and DOCX text extraction |
| Async DB Driver | Motor / PyMongo | Async MongoDB connectivity |
| Dev Server | Uvicorn | FastAPI ASGI server |
| Package Management | pip + venv | Python dependency isolation |

---

## 🏗️ System Architecture

```text
                    ┌─────────────────────┐
                    │      React + Vite   │
                    │      Frontend       │
                    └──────────┬──────────┘
                               │
                               │ REST API
                               ▼
                    ┌─────────────────────┐
                    │   Python + FastAPI  │
                    │      Backend        │
                    └──────┬───────┬──────┘
                           │       │
             ┌─────────────┘       └──────────────┐
             ▼                                    ▼
    ┌─────────────────┐                  ┌──────────────────┐
    │ Resume Parser   │                  │ Anthropic Claude │
    │ pdfplumber      │                  │      API         │
    │ python-docx     │                  └──────────────────┘
    └────────┬────────┘
             │
             ▼
    ┌─────────────────┐
    │ Resume          │
    │ Intelligence    │
    │ Engine          │
    └────────┬────────┘
             │
             ▼
    ┌─────────────────────────────┐
    │        MongoDB Atlas        │
    │        sessions collection  │
    └─────────────────────────────┘
```

---

## 🔄 How the System Works

### 1. Resume Upload & Parsing

The user uploads a PDF or DOCX resume through the React frontend.

The backend receives the file through:

```http
POST /api/resume/upload
```

The system then:

1. Extracts text using `pdfplumber` or `python-docx`
2. Detects skills and technologies
3. Identifies projects
4. Estimates experience
5. Calculates role suitability
6. Calculates a depth score
7. Creates a unique `session_id`
8. Stores the extracted information in MongoDB

---

### 2. Resume Intelligence Engine

The system uses a **70+ keyword bank across 8 categories** to identify relevant technical skills.

It also:

- Detects projects using action verbs such as `built`, `developed`, and `created`
- Estimates years of experience
- Calculates a depth score from skills, projects and experience
- Calculates suitability percentages for six role types

---

### 3. Dynamic Interview Engine

The parsed resume information is passed to Claude as context.

Claude generates eight personalized questions using the defined question ratio.

The questions are then cached in MongoDB so that they do not need to be regenerated unnecessarily.

---

### 4. Answer Evaluation

For each question, the candidate submits an answer.

The backend sends:

```text
Original Question
        +
Candidate Answer
        ↓
Anthropic Claude API
        ↓
Technical Accuracy
Clarity
Confidence
Depth
        +
Feedback
        +
Improvement Suggestion
```

The resulting evaluation is stored in the candidate's session document.

---

### 5. Final Report

Once all questions are answered:

```text
Individual Scores
       ↓
Score Aggregation
       ↓
Overall Performance
       ↓
Weakness Analysis
       ↓
4-Week Improvement Roadmap
       ↓
Final Report
```

---

## 📁 Project Structure

```text
prepMindAI/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── .env
│   │
│   ├── core/
│   │   └── database.py
│   │
│   ├── models/
│   │   └── schemas.py
│   │
│   ├── routers/
│   │   ├── resume.py
│   │   ├── interview.py
│   │   └── session.py
│   │
│   └── services/
│       ├── parser.py
│       └── ai_service.py
│
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   └── main.jsx
    │
    ├── index.html
    ├── package.json
    └── vite.config.js
```

### Backend Components

| File | Responsibility |
|---|---|
| `main.py` | FastAPI application entry point |
| `database.py` | MongoDB connection |
| `schemas.py` | Pydantic data models |
| `resume.py` | Resume upload endpoint |
| `interview.py` | Question generation and answer evaluation |
| `session.py` | Session and report retrieval |
| `parser.py` | PDF/DOCX parsing and resume analysis |
| `ai_service.py` | Claude API integration |

### Frontend Components

| File | Responsibility |
|---|---|
| `App.jsx` | Main React application |
| `main.jsx` | React entry point |
| `vite.config.js` | Development proxy configuration |

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/resume/upload` | Upload and analyze a PDF/DOCX resume |
| `GET` | `/api/interview/questions/{id}` | Generate/retrieve personalized interview questions |
| `POST` | `/api/interview/evaluate` | Evaluate a candidate's answer |
| `GET` | `/api/session/report/{id}` | Retrieve the final interview report |
| `GET` | `/api/session/{id}` | Retrieve raw session data |
| `GET` | `/` | Backend health check |

FastAPI also exposes interactive API documentation at:

```text
http://localhost:8000/docs
```

---

## 🗄️ Database Design

### Database

```text
prepMindAI
```

### Collection

```text
sessions
```

The application uses one main collection because an interview session contains a variable, nested structure.

Conceptually, a session document looks like:

```javascript
{
  session_id: "...",

  resume: {
    skills: [...],
    projects: [...],
    tech_stack: [...],
    role_suitability: {...},
    depth_score: 0
  },

  questions: [
    {
      id: "...",
      type: "...",
      question: "...",
      context: "..."
    }
  ],

  answers: [
    {
      question_id: "...",
      answer: "...",
      score: {
        technical: 0,
        clarity: 0,
        confidence: 0,
        depth: 0
      }
    }
  ],

  final_report: {
    overall_score: 0,
    scores: {...},
    weaknesses: [...],
    roadmap: [...]
  }
}
```

An index is created on `session_id` for efficient session lookups.

---

## 🔑 Environment Variables

Create a `.env` file inside the `backend` directory.

```env
ANTHROPIC_API_KEY=your_anthropic_api_key
MONGODB_URL=your_mongodb_connection_string
```

### Important

**Never commit your `.env` file or API keys to GitHub.**

Add this to `.gitignore`:

```gitignore
.env
venv/
__pycache__/
node_modules/
dist/
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Python
- Node.js and npm
- MongoDB Atlas account
- Anthropic API key

---

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPOSITORY_NAME.git
cd YOUR_REPOSITORY_NAME
```

> Replace `YOUR_GITHUB_USERNAME` and `YOUR_REPOSITORY_NAME` with your GitHub details.

---

### 2. Setup the Backend

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

#### Windows

```bash
venv\Scripts\activate
```

#### macOS / Linux

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create your `.env` file:

```env
ANTHROPIC_API_KEY=your_anthropic_api_key
MONGODB_URL=your_mongodb_connection_string
```

Start the FastAPI server:

```bash
uvicorn main:app --reload --port 8000
```

Backend will be available at:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

---

### 3. Setup the Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:3000
```

---

## 🔐 AI Integration

PrepMind AI uses the **Anthropic Claude API** for three major AI operations:

### Question Generation

Resume data is provided to Claude to generate personalized interview questions.

### Answer Evaluation

The original question and candidate answer are sent to Claude for evaluation across:

```text
Technical Accuracy
Clarity
Confidence
Depth
```

### Report Generation

The accumulated scores are provided to Claude to generate:

- Weakness analysis
- Personalized improvement recommendations
- A 4-week improvement roadmap

The project report specifies `claude-sonnet-4-20250514` as the model used for this implementation.

---

## 💰 Estimated AI Cost

The project documentation estimates that one complete interview session costs approximately:

```text
$0.05 – $0.15
```

depending on resume and answer length.

> Actual API pricing and model availability may change over time. Check Anthropic's current pricing and model documentation before deployment.

---

## 🗃️ Why MongoDB?

MongoDB is used because interview sessions contain flexible, nested data such as:

- Different numbers of questions
- Variable answer structures
- Resume information
- Nested scores
- Final reports

A single session can therefore be stored as one document:

```text
One session
   ├── Resume
   ├── Questions
   ├── Answers
   └── Final Report
```

This structure also allows the application to retrieve an existing session without regenerating the interview.

---

## 🎯 Target Users

PrepMind AI is primarily designed for:

- College students preparing for technical interviews
- Students from Tier 2/3 colleges
- Students preparing for campus placements
- Candidates who want project-specific interview practice
- Developers preparing for technical interviews

---

## 🔮 Future Scope

The project can be extended with:

- 🎙️ Real-time voice interviews
- 🗣️ Speech-to-text and text-to-speech
- 🎥 Video interview recording
- 📈 Confidence analysis
- 🏢 Company-specific interview modes
- 🏆 Peer comparison
- 📚 Interview history across multiple sessions
- 🌐 Chrome extension for job-description-based preparation
- 📱 Mobile application

---

## 📈 Potential Improvements

Future versions could also improve the system by introducing:

- More advanced resume parsing
- Better project and experience extraction
- More granular interview difficulty levels
- Role-specific question generation
- Interview analytics dashboards
- Long-term candidate progress tracking
- More sophisticated scoring and benchmarking

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch

```bash
git checkout -b feature/your-feature
```

3. Commit your changes

```bash
git commit -m "Add your feature"
```

4. Push the branch

```bash
git push origin feature/your-feature
```

5. Open a Pull Request

---

## 👨‍💻 Author

**Your Name**

GitHub: `https://github.com/YOUR_GITHUB_USERNAME`

Repository: `YOUR_REPOSITORY_NAME`

> Replace the placeholders above with your actual GitHub username, repository name, and author details.

---

## 📄 License

This project currently does not specify a license.

If you intend to make the project open source, consider adding an appropriate license such as the MIT License.

---

## ⭐ Project Summary

**PrepMind AI** combines resume parsing, NLP-based resume intelligence, generative AI, personalized interviewing, automated evaluation, and MongoDB-backed session management into a single full-stack application.

The complete experience is:

```text
Upload Resume
      ↓
Understand Candidate
      ↓
Generate Personalized Questions
      ↓
Conduct Mock Interview
      ↓
Evaluate Answers
      ↓
Analyze Weaknesses
      ↓
Create Improvement Roadmap
```

> **PrepMind AI — Don't practice generic interviews. Practice YOUR interview.**
