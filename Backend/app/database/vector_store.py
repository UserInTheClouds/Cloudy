import os
from app.config import GEMINI_API_KEY, DATABASE_URL

os.environ["GEMINI_API_KEY"] = GEMINI_API_KEY

# pyrefly: ignore [missing-import]
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
# pyrefly: ignore [missing-import]
from langchain_postgres.vectorstores import PGVector

# Using text-embedding-004 for vectorizing the documents
embeddings = GoogleGenerativeAIEmbeddings(model="models/text-embedding-004")

llm = ChatGoogleGenerativeAI(model="gemini-3.5-flash", temperature=0.2)

vector_store = PGVector(
    embeddings=embeddings,
    collection_name="hackathon_docs",
    connection=DATABASE_URL,
    use_jsonb=True,
)
