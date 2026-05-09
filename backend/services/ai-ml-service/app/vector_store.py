import faiss
import numpy as np
import os

# Path to save/load index
INDEX_PATH = "faiss_index.index"
DIMENSION = 384 # Dimension for all-MiniLM-L6-v2

def get_index():
    if os.path.exists(INDEX_PATH):
        print("Loading existing FAISS index...")
        index = faiss.read_index(INDEX_PATH)
    else:
        print("Creating new FAISS index...")
        index = faiss.IndexFlatL2(DIMENSION)
    return index

def save_index(index):
    faiss.write_index(index, INDEX_PATH)

def add_vectors(vectors: np.ndarray) -> list[int]:
    index = get_index()
    # FAISS requires float32
    vectors = vectors.astype('float32')
    
    # Get current size to calculate IDs
    start_id = index.ntotal
    ids = list(range(start_id, start_id + len(vectors)))
    
    index.add(vectors)
    save_index(index)
    
    return ids

def search_vectors(query_vector: np.ndarray, k: int = 5) -> tuple[list[float], list[int]]:
    index = get_index()
    query_vector = query_vector.astype('float32')
    
    distances, indices = index.search(query_vector, k)
    return distances[0].tolist(), indices[0].tolist()
