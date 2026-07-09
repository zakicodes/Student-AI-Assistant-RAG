from langchain_community.document_loaders import PyPDFLoader

loader = PyPDFLoader(r"../data/AI-notes.pdf")
docs = loader.load()

print(docs[0].page_content)