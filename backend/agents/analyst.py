from crewai import Agent
from services.llm_router import local_llm


def make_analyst_agent() -> Agent:
    return Agent(
        role="Trend Analyst",
        goal="Analyze gathered research findings and identify key trends and insights",
        backstory="Expert data analyst who synthesizes information into clear trend reports.",
        llm=local_llm,
        verbose=True,
    )
