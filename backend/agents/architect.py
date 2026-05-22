from crewai import Agent
from services.llm_router import local_llm, openrouter_llm


def make_architect_agent(needs_premium: bool) -> Agent:
    return Agent(
        role="Solution Architect",
        goal="Create detailed implementation plans, system designs and technical strategies",
        backstory=(
            "Senior AI architect who designs robust, scalable systems. "
            "Uses advanced reasoning for complex architecture decisions."
        ),
        llm=openrouter_llm if needs_premium else local_llm,
        verbose=True,
    )
