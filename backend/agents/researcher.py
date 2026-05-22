from crewai import Agent
from services.web_tool import web_search_tool
from services.llm_router import local_llm, openrouter_llm


def make_research_agent(needs_web: bool) -> Agent:
    return Agent(
        role="Web Research Specialist",
        goal="Gather accurate, relevant information about the given topic using web search when needed",
        backstory=(
            "You are an expert researcher. When internet access is available, "
            "you search the web for the latest data. Otherwise you reason from knowledge."
        ),
        llm=openrouter_llm if needs_web else local_llm,
        tools=[web_search_tool] if needs_web else [],
        verbose=True,
    )
