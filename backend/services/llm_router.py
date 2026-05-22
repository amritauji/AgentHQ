import os
from crewai import LLM
from dotenv import load_dotenv

load_dotenv()

# ── local Ollama (default) ────────────────────────────────────────────────────
local_llm = LLM(
    model="ollama/qwen2.5-coder:1.5b-base",
    base_url="http://localhost:11434",
    temperature=0.3,
    max_tokens=400,
    top_p=0.85,
)

# ── OpenRouter fallback (premium / large context / reasoning) ─────────────────
openrouter_llm = LLM(
    model="openrouter/meta-llama/llama-3.1-8b-instruct:free",
    api_key=os.getenv("OPENROUTER_API_KEY"),
    base_url="https://openrouter.ai/api/v1",
    temperature=0.6,
    max_tokens=1000,
)

# ── keywords that signal web/current-events need ──────────────────────────────
WEB_KEYWORDS = [
    "latest", "current", "today", "2024", "2025", "news", "trending",
    "recent", "live", "price", "stock", "market", "weather", "real-time",
]

# ── keywords that signal complex reasoning need ───────────────────────────────
REASONING_KEYWORDS = [
    "architecture", "design", "system", "strategy", "plan", "roadmap",
    "optimize", "compare", "evaluate", "recommend", "best approach",
]


def classify_prompt(prompt: str) -> dict:
    """
    Returns routing decision:
    {
        needs_web: bool,
        needs_premium: bool,
        llm: LLM  (local or openrouter)
    }
    """
    p = prompt.lower()

    needs_web      = any(kw in p for kw in WEB_KEYWORDS)
    needs_premium  = any(kw in p for kw in REASONING_KEYWORDS)

    # use OpenRouter if web data needed (summarization) or complex reasoning
    use_openrouter = needs_web or needs_premium

    return {
        "needs_web":     needs_web,
        "needs_premium": needs_premium,
        "llm":           openrouter_llm if use_openrouter else local_llm,
        "llm_name":      "openrouter" if use_openrouter else "local",
    }
