from langchain_chroma import Chroma
from rag.embeddings import embedding_model
import ollama

# -----------------------------
# LOAD VECTOR DATABASE
# -----------------------------

db = Chroma(
    persist_directory="rag/db",
    embedding_function=embedding_model
)

# -----------------------------
# ASK QUESTION
# -----------------------------

def ask_question(question):

    # SEARCH SIMILAR DOCUMENTS
    docs = db.similarity_search(question, k=3)

    if not docs:
        return "No relevant information found."

    # BUILD CONTEXT
    context = "\n\n".join([doc.page_content for doc in docs])

    # STRICT PROMPT
    prompt = f"""
You are an AI Student Assistant.

Answer ONLY from the provided context.

If the answer is not present in the context, say:
"I could not find this in the uploaded notes."

DO NOT make up answers.
DO NOT use outside knowledge.

Context:
{context}

Question:
{question}

Answer:
"""

    # OLLAMA RESPONSE
    response = ollama.chat(
        model="tinyllama",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return response["message"]["content"]