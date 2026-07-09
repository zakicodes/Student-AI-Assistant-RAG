from langchain_chroma import Chroma
from embeddings import embedding
from chunker import chunks

vectordb = Chroma.from_documents(
    documents=chunks,
    embedding=embedding,
    persist_directory="db"
)

print("Vector database created successfully")