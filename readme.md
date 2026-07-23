# Cloudy

A full-stack AI-powered web application that allows users to upload documents and interact with them using an AI chat interface. The system uses Retrieval-Augmented Generation (RAG) to provide accurate answers based on the uploaded documents.

## Tech Stack

*   **Frontend:** React (Vite), Redux Toolkit (State Management)
*   **Backend:** Python, FastAPI
*   **AI/LLM:** LangChain, Google Gemini (gemini-3.5-flash, text-embedding-004)
*   **Database:** PostgreSQL (Supabase) with pgvector
*   **Authentication:** Clerk (Frontend & Backend JWT verification)

## Setup Instructions

### Prerequisites

*   Node.js and npm
*   Python 3.8+
*   A Supabase project with the `pgvector` extension enabled
*   A Google Gemini API Key
*   A Clerk account (for Authentication keys)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd Backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: .\venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file in the `Backend` directory with the following variables:
   ```
   GEMINI_API_KEY=your_google_gemini_key
   DATABASE_URL=postgresql://postgres.your_project:password@aws-0-region.pooler.supabase.com:6543/postgres
   FRONTEND_URL=http://localhost:5173
   CLERK_ISSUER=https://clerk.your-domain.com
   ```
5. Start the backend server:
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd Frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `Frontend` directory with the following variables:
   ```
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## API Endpoints

*Both endpoints are protected and require a valid Clerk JWT passed in the `Authorization: Bearer <token>` header.*

*   `POST /upload`: Accepts a PDF file, chunks the text, and stores vectors in the database.
*   `POST /chat`: Accepts a query string, retrieves relevant document chunks, and returns an AI-generated answer with citations.
