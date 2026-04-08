# TestGenie - AI Test Case Generator

TestGenie is a full-stack AI-powered web application that generates comprehensive QA artifacts from software requirements.

## Features

- Input software requirement or feature description
- AI-generated:
  - Functional test cases
  - Edge test cases
  - Negative test cases
  - Bug predictions and failure points
  - Unit test scenarios (optional)
- Each test case includes:
  - Test case ID
  - Description
  - Steps
  - Expected result
- Authentication (signup/login)
- History of generated outputs
- Regenerate button for improved outputs
- Download as PDF or CSV
- Loading states, validation checks, and error handling
- Responsive, professional SaaS dashboard

## Tech Stack

- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- AI: OpenAI API (with fallback template mode when key is missing)
- Database: MongoDB Atlas (via Mongoose)
- Auth: JWT-based

## Folder Structure

project/
- frontend/
  - src/
    - components/
    - context/
    - pages/
    - services/
    - utils/
- backend/
  - src/
    - middleware/
    - models/
    - routes/
    - services/
    - utils/
  - sample-data/
- README.md

## API Routes

### Auth

- POST /api/auth/signup
- POST /api/auth/login

### Generations (requires Bearer token)

- GET /api/generations
- GET /api/generations/:id
- POST /api/generations/generate
- POST /api/generations/regenerate/:id

### Utility

- GET /api/health

## Local Setup

1) Clone and install dependencies

- Frontend:
  - cd frontend
  - npm install
- Backend:
  - cd backend
  - npm install

2) Configure environment variables

- Backend:
  - Copy backend/.env.example to backend/.env
  - Fill values: MONGODB_URI, JWT_SECRET, OPENAI_API_KEY, CLIENT_URL
- Frontend:
  - Copy frontend/.env.example to frontend/.env
  - Set VITE_API_BASE_URL (default: http://localhost:5000/api)

3) Run development servers

- Backend (Terminal 1):
  - cd backend
  - npm run dev
- Frontend (Terminal 2):
  - cd frontend
  - npm run dev

4) Open app

- http://localhost:5173

## Deployment

### Frontend (Vercel)

- Import frontend folder into Vercel
- Build command: npm run build
- Output dir: dist
- Env var: VITE_API_BASE_URL=https://your-backend-url/api

### Backend (Render or Railway)

- Deploy backend folder
- Start command: npm start
- Set env vars from backend/.env.example
- Ensure CLIENT_URL is your frontend domain

### Database (MongoDB Atlas)

- Create cluster and DB user
- Add network access (IP allowlist)
- Set MONGODB_URI in backend environment

## Sample Test Data

- backend/sample-data/sample-generation.json

## Notes

- If OPENAI_API_KEY is not configured, backend uses deterministic fallback generation so the app still works for demos.
- Use a strong JWT secret in production.
