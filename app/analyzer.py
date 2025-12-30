from langchain_core.prompts import ChatPromptTemplate
from .models import ResumeAnalysis
from .llm import llm


analyzer_prompt = ChatPromptTemplate.from_messages(
    [
        ("system", "You are an expert resume analyst. Analyze the resume and provide detailed feedback."),
        ("human", "Resume Content:\n{resume}")
    ]
)

analyzer_chain = analyzer_prompt | llm.with_structured_output(ResumeAnalysis)
