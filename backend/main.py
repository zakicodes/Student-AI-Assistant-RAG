from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import shutil
import os

from rag.query import ask_question

# -----------------------------
# FASTAPI APP
# -----------------------------

app = FastAPI()

# -----------------------------
# CORS
# -----------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# DATA FOLDER
# -----------------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATA_FOLDER = os.path.join(BASE_DIR, "data")

os.makedirs(DATA_FOLDER, exist_ok=True)

# -----------------------------
# REQUEST MODEL
# -----------------------------

class QueryRequest(BaseModel):
    question: str

# -----------------------------
# HOME ROUTE
# -----------------------------

@app.get("/")
def home():

    return {
        "message": "AI Student Assistant Backend Running"
    }

# -----------------------------
# CHAT ROUTE
# -----------------------------

@app.post("/chat")
def chat(request: QueryRequest):

    answer = ask_question(request.question)

    return {
        "question": request.question,
        "answer": answer
    }

# -----------------------------
# PDF UPLOAD ROUTE
# -----------------------------

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    file_path = os.path.join(DATA_FOLDER, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return {
        "message": "PDF uploaded successfully!",
        "filename": file.filename
    }