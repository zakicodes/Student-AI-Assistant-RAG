from langchain_chroma import Chroma
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

from rag.embeddings import embedding_model


def ingest_pdf(pdf_path):

    loader = PyPDFLoader(pdf_path)

    pages = loader.load()

    print(f"Loaded {len(pages)} pages")

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200
    )

    docs = text_splitter.split_documents(pages)

    print(f"Created {len(docs)} chunks")

    db = Chroma(
        persist_directory="rag/db",
        embedding_function=embedding_model
    )

    db.add_documents(docs)

    print("✅ Ingestion completed successfully!")

    return True