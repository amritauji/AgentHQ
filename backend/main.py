import logging
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from ws.manager import manager
from agents.crew import run_agents

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class PromptRequest(BaseModel):
    prompt: str


@app.get("/")
def home():
    return {"message": "AgentHQ Backend Running"}


@app.post("/run")
def run_ai(request: PromptRequest):
    result = run_agents(request.prompt)
    return {"response": str(result)}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    logger.info("WebSocket client connected. Total: %d", len(manager.active_connections))
    try:
        while True:
            data = await websocket.receive_text()
            logger.info("Received: %s", data)
    except Exception as e:
        logger.warning("WebSocket disconnected: %s", e)
        manager.disconnect(websocket)
