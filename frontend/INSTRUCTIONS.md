## Setup

1. Create virtual environment:
   python -m venv venv

2. Activate it:
   Windows:  venv\Scripts\activate
   Mac/Linux: source venv/bin/activate

3. Install dependencies:
   pip install -r requirements.txt

4. Create .env file (copy from .env.example):
   cp .env.example .env
   Then fill in your API keys

5. Run:
   uvicorn main:app --reload --port 8000