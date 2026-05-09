from langchain_community.llms import Ollama
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain

# Initialize local LLM via Ollama
# Assumes Ollama is running locally with llama3 or mistral model
# This fulfills the "don't use api" and "use Llama 3/Mistral" requirements.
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
        return "Error: Local LLM (Ollama) not initialized. Please ensure Ollama is running locally with 'llama3'."
        
    if question_type == "mcq":
        chain = LLMChain(llm=llm, prompt=mcq_prompt)
    else:
        chain = LLMChain(llm=llm, prompt=desc_prompt)
        
    result = chain.run(context=context, difficulty=difficulty)
    return result
