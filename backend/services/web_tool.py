from crewai.tools import BaseTool
from duckduckgo_search import DDGS


class WebSearchTool(BaseTool):
    name: str = "Web Search"
    description: str = (
        "Search the internet for current information, news, trends, prices, "
        "or any real-time data. Input should be a clear search query string."
    )

    def _run(self, query: str) -> str:
        try:
            with DDGS() as ddgs:
                results = list(ddgs.text(query, max_results=5))

            if not results:
                return "No results found for this query."

            output = []
            for r in results:
                output.append(f"Title: {r.get('title', '')}")
                output.append(f"URL: {r.get('href', '')}")
                output.append(f"Summary: {r.get('body', '')}")
                output.append("---")

            return "\n".join(output)

        except Exception as e:
            return f"Web search failed: {str(e)}"


web_search_tool = WebSearchTool()
