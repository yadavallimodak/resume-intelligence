from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.chat_history import InMemoryChatMessageHistory
from langchain_core.runnables.history import RunnableWithMessageHistory
from langchain_core.output_parsers import StrOutputParser
from .llm import llm

store = {}


def get_session_history(session_id: str):
    if session_id not in store:
        store[session_id] = InMemoryChatMessageHistory()
    return store[session_id]


coach_prompt = ChatPromptTemplate.from_messages(
    [
        ("system", "You are a career coach. You remember the candidate's resume details. Be encouraging."),
        MessagesPlaceholder(variable_name="chat_history"),
        ("human", "{input}")
    ]
)

coach_chain = coach_prompt | llm | StrOutputParser()

coach_with_memory = RunnableWithMessageHistory(
    coach_chain,
    get_session_history,
    input_messages_key="input",
    history_messages_key="chat_history",
)
