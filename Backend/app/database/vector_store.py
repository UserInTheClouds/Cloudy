import os
from app.config import GEMINI_API_KEY, DATABASE_URL

os.environ["GEMINI_API_KEY"] = GEMINI_API_KEY

# pyrefly: ignore [missing-import]
# pyrefly: ignore [missing-import]
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
# pyrefly: ignore [missing-import]
from langchain_postgres.vectorstores import PGVector

embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-2-preview")

llm = ChatGoogleGenerativeAI(model="gemini-3.6-flash", temperature=0.2, streaming=True)

vector_store = PGVector(
    embeddings=embeddings,
    collection_name="hackathon_docs_v2",
    connection=DATABASE_URL,
    use_jsonb=True,
)
