import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import AgentGraph from "../components/AgentGraph"

export default function Home() {
  const [logs, setLogs]               = useState([])
  const [lastEvent, setLastEvent]     = useState(null)
  const [finalOutput, setFinalOutput] = useState("")
  const [prompt, setPrompt]           = useState("")
  const [running, setRunning]         = useState(false)
  const [wsConnected, setWsConnected] = useState(false)

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8000/ws")

    ws.onopen    = () => setWsConnected(true)
    ws.onclose   = () => setWsConnected(false)
    ws.onerror   = () => setWsConnected(false)
    ws.onmessage = (e) => {
      const data = JSON.parse(e.data)
      setLogs(prev => [...prev, data])
      setLastEvent(data)
    }

    return () => ws.close()
  }, [])

  async function handleRun() {
    if (!prompt.trim() || running) return
    setRunning(true)
    setLogs([])
    setFinalOutput("")
    setLastEvent(null)

    try {
      const res  = await fetch("http://localhost:8000/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      })
      const data = await res.json()
      setFinalOutput(data.response ?? JSON.stringify(data, null, 2))
    } catch (e) {
      setFinalOutput(`Error: ${e.message}`)
    } finally {
      setRunning(false)
    }
  }

  return (
    <div style={{ width: "100vw", height: "100vh", display: "flex", flexDirection: "column", background: "#05050f", overflow: "hidden" }}>

      {/* ── navbar ── */}
      <div className="hq-navbar">
        <motion.span
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ repeat: Infinity, duration: 3 }}
          style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.3em", color: "#06b6d4", textTransform: "uppercase" }}
        >
          AgentHQ
        </motion.span>
        <span style={{ color: "#1a1a2e", fontSize: 12 }}>|</span>
        <span style={{ color: "#2a2a44", fontSize: 9, letterSpacing: "0.2em" }}>AUTONOMOUS AI PIPELINE</span>

        <div className="ms-auto d-flex align-items-center gap-3">
          <div className="d-flex align-items-center gap-2">
            <motion.span
              animate={{ opacity: wsConnected ? [0.4, 1, 0.4] : 1 }}
              transition={{ repeat: Infinity, duration: 1 }}
              style={{
                width: 6, height: 6, borderRadius: "50%", display: "inline-block",
                background: wsConnected ? "#22c55e" : "#ef4444",
                boxShadow: wsConnected ? "0 0 6px #22c55e" : "0 0 6px #ef4444",
              }}
            />
            <span style={{ color: wsConnected ? "#22c55e88" : "#ef444488", fontSize: 9, letterSpacing: "0.15em" }}>
              {wsConnected ? "CONNECTED" : "DISCONNECTED"}
            </span>
          </div>
          <span style={{ color: "#1a1a2e" }}>|</span>
          <span style={{ color: "#2a2a44", fontSize: 9, letterSpacing: "0.15em" }}>
            qwen2.5-coder:7b · ollama
          </span>
        </div>
      </div>

      {/* ── prompt bar ── */}
      <div className="hq-prompt-bar">
        <span style={{ color: "#2a2a44", fontSize: 11, letterSpacing: "0.1em", whiteSpace: "nowrap" }}>
          ▶ PROMPT
        </span>
        <input
          className="hq-input"
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleRun()}
          placeholder="Describe what you want the agents to research, analyze and architect..."
          disabled={running}
        />
        <button
          className="hq-run-btn"
          onClick={handleRun}
          disabled={running || !prompt.trim()}
        >
          {running ? (
            <span className="d-flex align-items-center gap-2">
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                style={{ display: "inline-block" }}
              >
                ⟳
              </motion.span>
              Running
            </span>
          ) : "Execute"}
        </button>
        {logs.length > 0 && (
          <button
            onClick={() => { setLogs([]); setFinalOutput(""); setLastEvent(null) }}
            style={{
              background: "transparent", border: "1px solid #1e1e32",
              borderRadius: 8, padding: "7px 14px", color: "#3a3a5c",
              fontSize: 10, cursor: "pointer", fontFamily: "inherit",
              letterSpacing: "0.12em",
            }}
          >
            RESET
          </button>
        )}
      </div>

      {/* ── main content ── */}
      <div style={{ flex: "1 1 0", minHeight: 0 }}>
        <AgentGraph
          lastEvent={lastEvent}
          logs={logs}
          finalOutput={finalOutput}
          running={running}
          wsConnected={wsConnected}
        />
      </div>
    </div>
  )
}
