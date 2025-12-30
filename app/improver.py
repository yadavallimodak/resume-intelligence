from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from .llm import llm


improver_prompt = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            "You are a professional resume writer. "
            "Provide 3 specific bullet points to improve the resume based on the analysis."
        ),
        ("human", "Original Resume:\n{resume}\nAnalysis:\n{analysis}")
    ]
)

improver_chain = improver_prompt | llm | StrOutputParser()
