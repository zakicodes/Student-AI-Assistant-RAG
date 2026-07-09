import ollama
from langchain_chroma import Chroma
from embeddings import embedding

vectordb = Chroma(
    persist_directory="db",
    embedding_function=embedding
)

query = input("Ask Question: ")

results = vectordb.similarity_search(query, k=3)

context = "\n".join([doc.page_content for doc in results])

prompt = f"""
Answer the question using the context below.

Context:
{context}

Question:
{query}
"""

response = ollama.chat(
    model='phi3',
    messages=[
        {
            'role': 'user',
            'content': prompt
        }
    ]
)

print("\nAI Answer:\n")
print(response['message']['content'])