from langchain_community.llms import Ollama
from langchain_core.prompts import PromptTemplate

# Initialize local LLM via Ollama
# Assumes Ollama is running locally with llama3 or mistral model
try:
    print("Initializing local LLM (Ollama - gemma)...")
    llm = Ollama(model="gemma")
except Exception as e:
    print(f"Failed to initialize Ollama: {e}")
    print("Ensure Ollama is running and the model is pulled.")
    llm = None

# Prompt for MCQ generation
mcq_prompt = PromptTemplate(
    input_variables=["context", "difficulty"],
    template="""
    You are an expert educational assessment creator.
    Based ONly on the following context, generate 3 Multiple Choice Questions (MCQs).
    Do not use any outside knowledge. If the context does not contain enough information, say so.
    
    Context: {context}
    Difficulty: {difficulty}
    
    Format each question as follows:
    Q: [Question text]
    A) [Option A]
    B) [Option B]
    C) [Option C]
    D) [Option D]
    Correct Answer: [Option Letter]
    """
)

# Prompt for Descriptive Question generation
desc_prompt = PromptTemplate(
    input_variables=["context", "difficulty"],
    template="""
    You are an expert educational assessment creator.
    Based ONly on the following context, generate 2 descriptive questions.
    Do not use any outside knowledge. If the context does not contain enough information, say so.
    
    Context: {context}
    Difficulty: {difficulty}
    
    Format:
    Q: [Question text]
    Model Answer: [Expected answer based on context]
    """
)

def generate_questions(context: str, question_type: str = "mcq", difficulty: str = "Medium") -> str:
    if llm is None:
        return "Error: Local LLM (Ollama) not initialized. Please ensure Ollama is running locally with 'gemma'."
        
    if question_type == "mcq":
        chain = mcq_prompt | llm
    else:
        chain = desc_prompt | llm
        
    result = chain.invoke({"context": context, "difficulty": difficulty})
    return result
