from langchain_text_splitters import RecursiveCharacterTextSplitter
from loader import docs

splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,
    chunk_overlap=50
)

chunks = splitter.split_documents(docs)

print(len(chunks))
print(chunks[0].page_content)