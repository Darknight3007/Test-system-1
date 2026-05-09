from sentence_transformers import SentenceTransformer
import numpy as np

# Load model lazily
model_name = "all-MiniLM-L6-v2"
model = None

def get_model():
    global model
    if model is None:
        print(f"Loading SentenceTransformer model: {model_name}...")
        model = SentenceTransformer(model_name)
    return model

def generate_embeddings(texts: list[str]) -> np.ndarray:
    m = get_model()
    embeddings = m.encode(texts, show_progress_bar=False)
    return embeddings
