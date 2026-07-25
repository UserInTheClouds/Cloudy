# Cloudy

A full-stack AI-powered web application that allows users to upload documents and interact with them using an AI chat interface. The system uses Retrieval-Augmented Generation (RAG) to provide accurate answers based on the uploaded documents.

[View Demo/Resource](https://drive.google.com/file/d/1iY3POfmxyFuZUTFMDO9WWdr_71hGdQff/view?usp=sharing)

Link - https://cloudy-frontend-bay.vercel.app/

## Tech Stack

*   **Frontend:** React (Vite), Redux Toolkit (State Management), TailwindCSS
*   **Backend:** Python, FastAPI
*   **AI/LLM:** LangChain, Google Gemini API (`gemini-3.6-flash`, `gemini-embedding-2-preview`)
*   **Database:** PostgreSQL (Supabase) with `pgvector`
*   **Authentication:** Clerk (Frontend & Backend JWT verification)

## Folder Structure

```
Creative_Hackathon/
├── Backend/
│   ├── app/
│   │   ├── api/          # FastAPI Routes & Dependencies
│   │   ├── database/     # Supabase PGVector Connection
│   │   ├── models/       # Pydantic Schemas
│   │   ├── services/     # Core logic (Chat, Docs, PDF parsing)
│   │   ├── utils/        # Helper functions
│   │   └── main.py       # FastAPI application entrypoint
│   ├── seed_db.py        # Script to seed sample documents
│   ├── checkmodels.py    # Script to check available Gemini models
│   └── requirements.txt  # Python dependencies
└── Frontend/
    ├── src/
    │   ├── components/   # React components (Layout, AuthSync, Sidebar)
    │   ├── pages/        # Main pages (Dashboard, Chat, Search, Generate)
    │   ├── services/     # API fetch services
    │   ├── store/        # Redux store slices
    │   ├── App.jsx       # React Router setup
    │   └── index.css     # Global Tailwind styles
    └── package.json      # Node dependencies
```

## Setup Instructions

### Prerequisites

*   Node.js and npm
*   Python 3.8+
*   A Supabase project with the `pgvector` extension enabled
*   A Google AI Studio / Gemini API Key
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
   CLERK_SECRET_KEY=your_clerk_secret_key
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

### Document Management
*   `POST /upload`: Accepts a PDF or DOCX file (up to 50MB), chunks the text, and stores vectors in the database.
*   `GET /documents`: Returns a list of distinct document filenames uploaded to the system.
*   `DELETE /documents/{filename}`: Deletes all vector chunks associated with a specific filename.

### AI & Chat Features
*   `POST /chat`: Accepts a query string, retrieves relevant document chunks, and returns an AI-generated answer synchronously.
*   `POST /chat/stream`: Same as `/chat` but streams the response tokens back via Server-Sent Events (SSE).
*   `POST /summarize`: Generates a high-level overview and summary of a specific uploaded document.
*   `POST /generate`: Drafts a new document (e.g. a contract or letter) using uploaded documents as reference context.
*   `POST /search`: Performs a semantic vector search across all documents and returns raw clauses with relevance scores.
