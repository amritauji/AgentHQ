from crewai import Task, Crew

from agents.researcher import make_research_agent
from agents.analyst import make_analyst_agent
from agents.architect import make_architect_agent
from services.llm_router import classify_prompt

from ws.manager import manager
import asyncio


async def send_event(from_agent, to_agent, task, status="idle"):
    await manager.broadcast({
        "from": from_agent,
        "to": to_agent,
        "task": task,
        "status": status,
    })


def emit(from_agent, to_agent, task, status="idle"):
    try:
        loop = asyncio.get_event_loop()
        if loop.is_running():
            loop.create_task(send_event(from_agent, to_agent, task, status))
        else:
            loop.run_until_complete(send_event(from_agent, to_agent, task, status))
    except RuntimeError:
        asyncio.run(send_event(from_agent, to_agent, task, status))


def run_agents(user_prompt: str):
    try:
        # ── classify prompt ───────────────────────────────────────────────────
        routing = classify_prompt(user_prompt)
        needs_web     = routing["needs_web"]
        needs_premium = routing["needs_premium"]
        llm_name      = routing["llm_name"]

        emit("System", "User",
             f"Routing: {'🌐 Web search enabled' if needs_web else '🔒 Local only'} · "
             f"{'⚡ Premium reasoning' if needs_premium else '🏠 Local LLM'} ({llm_name})",
             "thinking")

        # ── build agents dynamically based on routing ─────────────────────────
        research_agent  = make_research_agent(needs_web)
        analyst_agent   = make_analyst_agent()
        architect_agent = make_architect_agent(needs_premium)

        # ── research phase ────────────────────────────────────────────────────
        emit("User", "Research Agent", user_prompt, "walking")
        emit("Research Agent", "Research Agent",
             f"{'Searching web for: ' if needs_web else 'Researching: '}{user_prompt[:60]}",
             "thinking")

        research_task = Task(
            description=f"Summarize key facts about: {user_prompt}. {'Use Web Search tool.' if needs_web else ''} Max 4 sentences.",
            agent=research_agent,
            expected_output="4 sentence factual summary",
        )

        emit("Research Agent", "Research Agent", "Writing research notes", "typing")

        # ── analysis phase ────────────────────────────────────────────────────
        emit("Research Agent", "Analyst Agent", "Research completed → handing off", "walking")
        emit("Analyst Agent", "Analyst Agent", "Reviewing research data", "thinking")

        analysis_task = Task(
            description="List 3 key insights from the research. One sentence each.",
            agent=analyst_agent,
            expected_output="3 bullet point insights",
            context=[research_task],
        )

        emit("Analyst Agent", "Analyst Agent", "Compiling trend report", "typing")

        # ── architecture phase ────────────────────────────────────────────────
        emit("Analyst Agent", "Architect Agent", "Analysis completed → handing off", "walking")
        emit("Architect Agent", "Architect Agent",
             f"{'Designing with premium reasoning' if needs_premium else 'Planning implementation'}",
             "thinking")

        architecture_task = Task(
            description="Give 3 actionable next steps based on the research and analysis. Be brief.",
            agent=architect_agent,
            expected_output="3 actionable next steps",
            context=[research_task, analysis_task],
        )

        emit("Architect Agent", "Architect Agent", "Drafting system design", "typing")

        # ── run crew ──────────────────────────────────────────────────────────
        crew = Crew(
            agents=[research_agent, analyst_agent, architect_agent],
            tasks=[research_task, analysis_task, architecture_task],
            verbose=True,
        )

        result = crew.kickoff()

        emit("Architect Agent", "User", "All tasks completed successfully", "completed")

        return result

    except Exception as e:
        emit("System", "User", f"Error: {str(e)[:100]}", "error")
        raise
