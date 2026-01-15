# LawGPT India Backend

FastAPI backend for AI-powered legal assistant.

## Setup

```bash
cd backend
python -m venv venv
.\venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

## Environment Variables

Create `.env` file:
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/lawgpt
JWT_SECRET=your-secret-key
GEMINI_API_KEY=your-gemini-key
STRIPE_SECRET_KEY=your-stripe-key
STRIPE_WEBHOOK_SECRET=your-webhook-secret
```

## Run Development Server

```bash
uvicorn app.main:app --reload --port 8000
```

## API Documentation

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
