# AgentHQ

**AgentHQ** is a full‑stack application that coordinates autonomous AI agents to research, analyse and architect solutions based on a user prompt. The backend is built with **FastAPI**, **CrewAI** and **Ollama/OpenRouter** for LLM routing, while the frontend is a modern **React** UI powered by **Vite**, **TailwindCSS**, **Bootstrap**, and **Framer Motion** for visualisation of the agent pipeline.

---

## ✨ Key Features
- **Prompt‑driven workflow** – users submit a text prompt; the system classifies it and routes the request to the appropriate LLMs and tools.
- **Dynamic agent creation** – research, analyst and architect agents are instantiated on‑the‑fly based on routing decisions (web search, premium reasoning).
- **Real‑time UI** – WebSocket connection streams events from the backend, showing live status, graph edges and logs.
- **Modular architecture** – clear separation of concerns: agents, services, WebSocket manager and FastAPI endpoints.
- **Fallback LLM strategy** – uses a local Ollama model by default and falls back to OpenRouter for web‑augmented or complex reasoning.
- **Extensible toolset** – web search tool (DuckDuckGo) can be enabled automatically via keyword detection.

---

## 🛠️ Tech Stack
| Layer | Technology |
|------|------------|
| **Backend** | Python 3.12, FastAPI, CrewAI, Pydantic, WebSockets, `uvicorn` |
| **LLM** | Ollama (`qwen2.5-coder:1.5b-base`), OpenRouter (`meta‑llama/llama‑3.1‑8b‑instruct:free`) |
| **Web Search** | DuckDuckGo Search (`duckduckgo_search` library) |
| **Frontend** | React 19, Vite 8, TailwindCSS 4, Bootstrap 5, Framer Motion, Zustand, socket.io-client |
| **Styling** | Tailwind, Bootstrap utilities, custom CSS (`index.css`, `App.css`) |
| **Packaging** | npm scripts (`dev`, `build`, `lint`, `preview`) |
| **Version Control** | Git (GitHub) |

---

## 📐 Architecture Overview
```
AgentHQ
├─ backend/                     # FastAPI server
│  ├─ agents/                  # CrewAI agents (researcher, analyst, architect)
│  ├─ config/                  # LLM configuration
│  ├─ services/                # LLM router, web search tool
│  ├─ ws/                      # WebSocket connection manager
│  └─ main.py                  # API endpoints (GET /, POST /run, WS /ws)
│
├─ frontend/                    # React UI
│  ├─ public/                  # static assets (favicon, icons)
│  ├─ src/
│  │  ├─ components/          # AgentGraph visualisation component
│  │  ├─ pages/               # Home page with prompt bar and WS handling
│  │  ├─ App.jsx / main.jsx    # App bootstrap
│  │  └─ index.css / App.css   # Global styling
│  └─ README.md                # This file
│
└─ .gitignore                  # Global ignore rules
```

* **Backend flow**:
1. `POST /run` receives a prompt.
2. `classify_prompt` decides whether web data or premium reasoning is needed.
3. Appropriate agents are created (`make_research_agent`, `make_analyst_agent`, `make_architect_agent`).
4. A `Crew` runs the three tasks sequentially, broadcasting each state change via the WebSocket manager.
5. Final result is returned to the client.

* **Frontend flow**:
1. Opens a WebSocket to `ws://localhost:8000/ws`.
2. Sends the prompt to the backend via `fetch`.
3. Receives streamed events, updates the graph, activity log and final output panel.
4. Uses Framer Motion for smooth animations and Tailwind/Bootstrap for styling.

---

## 🚀 Getting Started
### Prerequisites
- **Node.js 20+**
- **Python 3.12+**
- **Ollama** installed and running locally (default port 11434) – or an OpenRouter API key in a `.env` file (`OPENROUTER_API_KEY`).

### Backend Setup
```bash
# Clone the repo (already done) and navigate to the project root
cd AgentHQ

# (Optional) create a virtual environment
python -m venv venv
source venv/Scripts/activate   # Windows PowerShell

# Install Python dependencies
pip install -r backend/requirements.txt   # currently empty – add needed packages:
# pip install fastapi uvicorn crewai duckduckgo-search python-dotenv

# Run the server
uvicorn backend.main:app --reload --port 8000
```
> The backend will be reachable at `http://localhost:8000`.

### Frontend Setup
```bash
cd frontend
npm install
npm run dev   # Vite dev server on http://localhost:5173
```
The UI will automatically connect to the backend WebSocket.

---

## 📦 Deployment
- **Docker** (optional) – you can containerise the backend and frontend separately and expose ports `8000` (API) and `5173` (Vite). Use a reverse proxy (nginx) for production.
- **Static build** – `npm run build` creates a `dist` folder that can be served by any static file server. The backend can also serve the built assets if desired.

---

## 🧪 Testing
- Backend: use `pytest` (add tests under `backend/tests`).
- Frontend: run `npm run lint` and consider adding React Testing Library tests.

---

## 📚 How to Contribute
1. Fork the repository.
2. Create a feature branch (`git checkout -b feat/awesome-feature`).
3. Make your changes and ensure lint passes.
4. Commit with a clear message (`git commit -m "feat: add XYZ"`).
5. Push and open a Pull Request.

---

## 📜 License
This project is open‑source and available under the MIT License.
