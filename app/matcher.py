from langchain_core.prompts import ChatPromptTemplate
from .models import JobMatch
from .llm import llm


matcher_prompt = ChatPromptTemplate.from_messages(
    [
        ("system", "You are an expert recruiter. Compare the resume with the job description."),
        ("human", "Resume: {resume}\nJob Description: {job_description}")
    ]
)

matcher_chain = matcher_prompt | llm.with_structured_output(JobMatch)
