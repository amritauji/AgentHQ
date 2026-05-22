import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

// ─── constants ────────────────────────────────────────────────────────────────

const NODES = [
  { id: "User",            emoji: "👤", color: "#a78bfa", glow: "#7c3aed" },
  { id: "Research Agent",  emoji: "🔍", color: "#38bdf8", glow: "#0ea5e9" },
  { id: "Analyst Agent",   emoji: "📊", color: "#fde047", glow: "#ca8a04" },
  { id: "Architect Agent", emoji: "🏗️", color: "#4ade80", glow: "#16a34a" },
]

const STATUS = {
  idle:      { label: "IDLE",     color: "#2a2a44", bg: "transparent" },
  thinking:  { label: "THINKING", color: "#38bdf8", bg: "#38bdf810" },
  typing:    { label: "WORKING",  color: "#00ffb4", bg: "#00ffb410" },
  walking:   { label: "SENDING",  color: "#a855f7", bg: "#a855f710" },
  completed: { label: "DONE",     color: "#22c55e", bg: "#22c55e10" },
  error:     { label: "ERROR",    color: "#ef4444", bg: "#ef444410" },
}

const TIMELINE_STEPS = ["Research", "Analysis", "Architecture", "Complete"]

// ─── helpers ──────────────────────────────────────────────────────────────────

function PulseDot({ color, size = 6 }) {
  return (
    <motion.span
      animate={{ opacity: [0.4, 1, 0.4] }}
      transition={{ repeat: Infinity, duration: 1.2 }}
      style={{
        display: "inline-block",
        width: size, height: size,
        borderRadius: "50%",
        background: color,
        boxShadow: `0 0 6px ${color}`,
        flexShrink: 0,
      }}
    />
  )
}

// ─── Node ─────────────────────────────────────────────────────────────────────

function Node({ node, status, onClick, selected }) {
  const s = STATUS[status] || STATUS.idle
  const isActive = status !== "idle"

  return (
    <div className="hq-node" onClick={() => onClick(node.id)} style={{ cursor: "pointer" }}>
      <span
        className="hq-node-badge"
        style={{ color: s.color, background: s.bg, borderColor: s.color + "44" }}
      >
        {s.label}
      </span>

      <motion.div
        className="hq-node-circle"
        animate={{
          scale: isActive ? [1, 1.07, 1] : 1,
          boxShadow: isActive
            ? [`0 0 0px ${node.glow}00`, `0 0 28px ${node.glow}`, `0 0 0px ${node.glow}00`]
            : selected ? `0 0 0 2px ${node.color}88` : "none",
        }}
        transition={{ repeat: isActive ? Infinity : 0, duration: 1.6, ease: "easeInOut" }}
        style={{
          background: `radial-gradient(circle at 35% 30%, ${node.color}22, #08081a)`,
          borderColor: isActive ? node.color : selected ? node.color + "66" : node.color + "28",
        }}
      >
        <span style={{ fontSize: 26 }}>{node.emoji}</span>

        {isActive && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2.4, ease: "linear" }}
            style={{
              position: "absolute", inset: -7, borderRadius: "50%",
              border: "1.5px solid transparent",
              borderTopColor: node.color,
              borderRightColor: node.color + "33",
            }}
          />
        )}
      </motion.div>

      <span
        className="hq-node-name"
        style={{ color: isActive ? node.color : selected ? node.color + "99" : undefined }}
      >
        {node.id}
      </span>
    </div>
  )
}

// ─── SVG Edge canvas ──────────────────────────────────────────────────────────

function GraphEdges({ activeEdge, nodeCount }) {
  return (
    <svg
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 1 }}
    >
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {NODES.map((_, i) => {
        if (i === NODES.length - 1) return null
        const x1 = `${((i + 0.5) / nodeCount) * 100}%`
        const x2 = `${((i + 1.5) / nodeCount) * 100}%`
        const isActive = activeEdge?.from === i
        return (
          <line
            key={i}
            x1={x1} y1="50%" x2={x2} y2="50%"
            stroke={isActive ? NODES[i + 1].color : "#1a1a2e"}
            strokeWidth={isActive ? 2 : 1}
            strokeDasharray={isActive ? "none" : "5 5"}
            filter={isActive ? "url(#glow)" : "none"}
            style={{ transition: "stroke 0.4s" }}
          />
        )
      })}
    </svg>
  )
}

// ─── Animated data packet ─────────────────────────────────────────────────────

function DataPacket({ activeEdge, nodeCount }) {
  if (!activeEdge) return null
  const fromPct = ((activeEdge.from + 0.5) / nodeCount) * 100
  const toPct   = ((activeEdge.to   + 0.5) / nodeCount) * 100

  return (
    <AnimatePresence>
      <motion.div
        key={`${activeEdge.from}-${activeEdge.to}-${Date.now()}`}
        initial={{ left: `${fromPct}%`, top: "50%", opacity: 0, scale: 0.4, y: "-50%", x: "-50%" }}
        animate={{ left: `${toPct}%`,  top: "50%", opacity: 1, scale: 1,   y: "-50%", x: "-50%" }}
        exit={{ opacity: 0, scale: 0.2 }}
        transition={{ duration: 1.4, ease: "easeInOut" }}
        style={{
          position: "absolute", zIndex: 10,
          width: 12, height: 12, borderRadius: "50%",
          background: activeEdge.color,
          boxShadow: `0 0 16px ${activeEdge.color}, 0 0 32px ${activeEdge.color}66`,
        }}
      />
    </AnimatePresence>
  )
}

// ─── Activity log ─────────────────────────────────────────────────────────────

function ActivityFeed({ logs }) {
  const ref = useRef(null)
  useEffect(() => { ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" }) }, [logs])

  return (
    <div className="hq-card d-flex flex-column h-100">
      <div className="hq-card-header">
        <div className="hq-card-dot" style={{ background: "#38bdf8", boxShadow: "0 0 6px #38bdf8" }} />
        <span className="hq-card-label">Live Activity</span>
        <span className="ms-auto" style={{ fontSize: 9, color: "#2a2a44" }}>{logs.length} events</span>
      </div>
      <div ref={ref} className="flex-1 overflow-auto p-2" style={{ minHeight: 0 }}>
        {logs.length === 0 ? (
          <p style={{ color: "#2a2a44", fontSize: 11, padding: "12px 8px" }}>Waiting for agents to start...</p>
        ) : logs.map((log, i) => {
          const s = STATUS[log.status] || STATUS.idle
          return (
            <div key={i} className="hq-log-entry px-2">
              <div className="d-flex align-items-center gap-2 mb-1">
                <span style={{ color: "#3a3a5c", fontSize: 9 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ color: "#fbbf24", fontSize: 11, fontWeight: 600 }}>{log.from}</span>
                <span style={{ color: "#2a2a44", fontSize: 10 }}>→</span>
                <span style={{ color: "#38bdf8", fontSize: 11, fontWeight: 600 }}>{log.to}</span>
                <span
                  className="ms-auto"
                  style={{
                    fontSize: 8, fontWeight: 700, letterSpacing: "0.15em",
                    padding: "1px 7px", borderRadius: 999,
                    color: s.color, background: s.bg, border: `1px solid ${s.color}33`,
                  }}
                >
                  {s.label}
                </span>
              </div>
              <p style={{ color: "#4a4a6a", fontSize: 10, paddingLeft: 20, lineHeight: 1.5 }}>{log.task}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Final output ─────────────────────────────────────────────────────────────

function OutputPanel({ finalOutput }) {
  const hasOutput = !!finalOutput

  return (
    <div
      className="hq-card d-flex flex-column h-100"
      style={{
        borderColor: hasOutput ? "#22c55e33" : "#1a1a2e",
        boxShadow: hasOutput ? "0 0 24px #22c55e0a" : "none",
        transition: "border-color 0.5s, box-shadow 0.5s",
      }}
    >
      <div className="hq-card-header">
        <div
          className="hq-card-dot"
          style={{
            background: hasOutput ? "#22c55e" : "#1e1e32",
            boxShadow: hasOutput ? "0 0 8px #22c55e" : "none",
            transition: "all 0.4s",
          }}
        />
        <span className="hq-card-label" style={{ color: hasOutput ? "#22c55e88" : undefined }}>
          Mission Output
        </span>
        {hasOutput && (
          <motion.span
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            className="ms-auto"
            style={{ fontSize: 9, color: "#22c55e", letterSpacing: "0.1em" }}
          >
            ✓ COMPLETE
          </motion.span>
        )}
      </div>
      <div className="flex-1 overflow-auto p-3" style={{ minHeight: 0 }}>
        {hasOutput ? (
          <motion.pre
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              color: "#c4c4d4", fontSize: 11, lineHeight: 1.7,
              whiteSpace: "pre-wrap", wordBreak: "break-word",
              fontFamily: "inherit", margin: 0,
            }}
          >
            {finalOutput}
          </motion.pre>
        ) : (
          <div className="d-flex flex-column align-items-center justify-content-center h-100 gap-2"
            style={{ opacity: 0.3 }}>
            <span style={{ fontSize: 28 }}>📋</span>
            <span style={{ color: "#3a3a5c", fontSize: 10, letterSpacing: "0.1em" }}>
              OUTPUT WILL APPEAR HERE
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Timeline ─────────────────────────────────────────────────────────────────

function Timeline({ logs }) {
  const completedSteps = new Set()
  logs.forEach(l => {
    if (l.status === "completed" || l.status === "typing") {
      if (l.to === "Research Agent")  completedSteps.add(0)
      if (l.to === "Analyst Agent")   completedSteps.add(1)
      if (l.to === "Architect Agent") completedSteps.add(2)
      if (l.from === "Architect Agent" && l.status === "completed") completedSteps.add(3)
    }
  })

  const colors = ["#38bdf8", "#fde047", "#4ade80", "#a78bfa"]

  return (
    <div className="hq-card px-3 py-2 d-flex align-items-center gap-0" style={{ height: "100%" }}>
      <span className="hq-card-label me-3" style={{ whiteSpace: "nowrap" }}>Pipeline</span>
      <div className="d-flex align-items-center flex-1 position-relative" style={{ gap: 0 }}>
        {TIMELINE_STEPS.map((step, i) => {
          const done = completedSteps.has(i)
          const color = colors[i]
          return (
            <div key={i} className="d-flex align-items-center flex-1">
              <div className="hq-tl-step">
                <motion.div
                  className="hq-tl-dot"
                  animate={{
                    borderColor: done ? color : "#1e1e32",
                    background: done ? color + "33" : "#05050f",
                    boxShadow: done ? `0 0 8px ${color}` : "none",
                  }}
                  transition={{ duration: 0.4 }}
                />
                <span
                  className="hq-tl-label"
                  style={{ color: done ? color : undefined }}
                >
                  {step}
                </span>
              </div>
              {i < TIMELINE_STEPS.length - 1 && (
                <motion.div
                  className="flex-1"
                  style={{ height: 1, marginBottom: 16 }}
                  animate={{
                    background: done ? color : "#1a1a2e",
                    boxShadow: done ? `0 0 4px ${color}` : "none",
                  }}
                  transition={{ duration: 0.4 }}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Metrics HUD ──────────────────────────────────────────────────────────────

function MetricsHUD({ logs, running, wsConnected }) {
  const activeCount = logs.filter(l => l.status !== "idle" && l.status !== "completed").length
  const doneCount   = logs.filter(l => l.status === "completed").length

  return (
    <div className="d-flex align-items-center gap-3 h-100">
      {[
        { label: "Events",  value: logs.length,   color: "#38bdf8" },
        { label: "Active",  value: activeCount,   color: "#fde047" },
        { label: "Done",    value: doneCount,     color: "#22c55e" },
      ].map(m => (
        <div key={m.label} className="hq-card px-3 py-2 d-flex align-items-center gap-2">
          <span style={{ fontSize: 16, fontWeight: 700, color: m.color }}>{m.value}</span>
          <span style={{ fontSize: 9, color: "#2a2a44", letterSpacing: "0.12em" }}>{m.label.toUpperCase()}</span>
        </div>
      ))}
      <div className="hq-card px-3 py-2 d-flex align-items-center gap-2">
        <PulseDot color={wsConnected ? "#22c55e" : "#ef4444"} />
        <span style={{ fontSize: 9, color: "#2a2a44", letterSpacing: "0.12em" }}>
          {wsConnected ? "WS LIVE" : "WS OFF"}
        </span>
      </div>
      <div className="hq-card px-3 py-2 d-flex align-items-center gap-2">
        <PulseDot color={running ? "#fde047" : "#2a2a44"} />
        <span style={{ fontSize: 9, color: "#2a2a44", letterSpacing: "0.12em" }}>
          {running ? "RUNNING" : "IDLE"}
        </span>
      </div>
    </div>
  )
}

// ─── Inspector panel ──────────────────────────────────────────────────────────

function Inspector({ selectedNode, statuses, logs }) {
  const node     = NODES.find(n => n.id === selectedNode)
  const status   = statuses[selectedNode] || "idle"
  const s        = STATUS[status] || STATUS.idle
  const nodeLogs = logs.filter(l => l.from === selectedNode || l.to === selectedNode).slice(-5)

  if (!node) {
    return (
      <div className="hq-card d-flex flex-column h-100">
        <div className="hq-card-header">
          <div className="hq-card-dot" style={{ background: "#2a2a44" }} />
          <span className="hq-card-label">Agent Inspector</span>
        </div>
        <div className="flex-1 d-flex align-items-center justify-content-center flex-column gap-2"
          style={{ opacity: 0.3 }}>
          <span style={{ fontSize: 24 }}>🔎</span>
          <span style={{ color: "#3a3a5c", fontSize: 10, letterSpacing: "0.1em" }}>CLICK A NODE</span>
        </div>
      </div>
    )
  }

  return (
    <div className="hq-card d-flex flex-column h-100">
      <div className="hq-card-header">
        <div className="hq-card-dot" style={{ background: node.color, boxShadow: `0 0 6px ${node.color}` }} />
        <span className="hq-card-label" style={{ color: node.color + "aa" }}>{node.id}</span>
        <span
          className="ms-auto"
          style={{
            fontSize: 8, fontWeight: 700, letterSpacing: "0.15em",
            padding: "2px 8px", borderRadius: 999,
            color: s.color, background: s.bg, border: `1px solid ${s.color}33`,
          }}
        >
          {s.label}
        </span>
      </div>
      <div className="p-3 d-flex flex-column gap-3 overflow-auto flex-1" style={{ minHeight: 0 }}>
        {/* avatar */}
        <div className="d-flex align-items-center gap-3">
          <div style={{
            width: 48, height: 48, borderRadius: "50%", fontSize: 22,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: `radial-gradient(circle at 35% 30%, ${node.color}22, #08081a)`,
            border: `2px solid ${node.color}44`,
          }}>
            {node.emoji}
          </div>
          <div>
            <p style={{ color: "#c4c4d4", fontSize: 12, fontWeight: 600 }}>{node.id}</p>
            <p style={{ color: "#3a3a5c", fontSize: 9, letterSpacing: "0.1em" }}>AUTONOMOUS AGENT</p>
          </div>
        </div>

        {/* stats */}
        <div className="d-flex flex-column gap-2">
          {[
            { label: "Status",     value: status.toUpperCase(), color: s.color },
            { label: "Events",     value: nodeLogs.length,      color: node.color },
            { label: "Model",      value: "qwen2.5-coder:7b",   color: "#4a4a6a" },
            { label: "Transport",  value: "WebSocket",          color: "#4a4a6a" },
          ].map(row => (
            <div key={row.label} className="d-flex justify-content-between align-items-center"
              style={{ borderBottom: "1px solid #0e0e1a", paddingBottom: 6 }}>
              <span style={{ color: "#2a2a44", fontSize: 9, letterSpacing: "0.12em" }}>{row.label.toUpperCase()}</span>
              <span style={{ color: row.color, fontSize: 10, fontWeight: 600 }}>{row.value}</span>
            </div>
          ))}
        </div>

        {/* recent logs */}
        <div>
          <p style={{ color: "#2a2a44", fontSize: 9, letterSpacing: "0.15em", marginBottom: 8 }}>RECENT EVENTS</p>
          {nodeLogs.length === 0
            ? <p style={{ color: "#1e1e32", fontSize: 10 }}>No events yet</p>
            : nodeLogs.map((l, i) => (
              <div key={i} style={{ borderBottom: "1px solid #0e0e1a", paddingBottom: 6, marginBottom: 6 }}>
                <p style={{ color: "#4a4a6a", fontSize: 10 }}>{l.task}</p>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  )
}

// ─── Main graph canvas ────────────────────────────────────────────────────────

function GraphCanvas({ statuses, activeEdge, onNodeClick, selectedNode }) {
  return (
    <div className="hq-card h-100 position-relative overflow-hidden">
      <div className="hq-card-header">
        <div className="hq-card-dot" style={{ background: "#a78bfa", boxShadow: "0 0 6px #a78bfa" }} />
        <span className="hq-card-label">Execution Graph</span>
        <span className="ms-auto" style={{ fontSize: 9, color: "#2a2a44" }}>
          {NODES.length} nodes · {NODES.length - 1} edges
        </span>
      </div>
      <div className="hq-graph-canvas" style={{ height: "calc(100% - 37px)" }}>
        <GraphEdges activeEdge={activeEdge} nodeCount={NODES.length} />
        <DataPacket activeEdge={activeEdge} nodeCount={NODES.length} />

        {/* nodes row */}
        <div
          className="position-relative d-flex align-items-center justify-content-between w-100 px-5"
          style={{ zIndex: 2 }}
        >
          {NODES.map(node => (
            <Node
              key={node.id}
              node={node}
              status={statuses[node.id]}
              onClick={onNodeClick}
              selected={selectedNode === node.id}
            />
          ))}
        </div>

        {/* data flow label */}
        <AnimatePresence>
          {activeEdge && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              style={{
                position: "absolute", bottom: 24,
                left: "50%", transform: "translateX(-50%)",
                fontSize: 10, fontWeight: 600, letterSpacing: "0.1em",
                padding: "4px 16px", borderRadius: 999,
                color: activeEdge.color,
                background: activeEdge.color + "12",
                border: `1px solid ${activeEdge.color}33`,
                whiteSpace: "nowrap",
              }}
            >
              ⟶ {NODES[activeEdge.from]?.id} → {NODES[activeEdge.to]?.id}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── Root export ──────────────────────────────────────────────────────────────

export default function AgentGraph({ lastEvent, logs, finalOutput, running, wsConnected }) {
  const [statuses, setStatuses] = useState({
    "User": "idle", "Research Agent": "idle",
    "Analyst Agent": "idle", "Architect Agent": "idle",
  })
  const [activeEdge, setActiveEdge]     = useState(null)
  const [selectedNode, setSelectedNode] = useState(null)

  useEffect(() => {
    if (!lastEvent) return
    const { from, to, status } = lastEvent

    setStatuses(prev => ({ ...prev, [to]: status }))

    const fi = NODES.findIndex(n => n.id === from)
    const ti = NODES.findIndex(n => n.id === to)
    if (fi !== -1 && ti !== -1) {
      setActiveEdge({ from: fi, to: ti, color: NODES[ti].color })
      setTimeout(() => setActiveEdge(null), 2200)
    }

    if (status === "completed") {
      setTimeout(() => setStatuses(prev => ({ ...prev, [to]: "idle" })), 2800)
    }
  }, [lastEvent])

  return (
    <div
      className="d-flex flex-column"
      style={{ width: "100vw", height: "100%", background: "#05050f", overflow: "hidden" }}
    >
      {/* ── row 1: graph + inspector ── */}
      <div className="d-flex flex-1 gap-2 px-2 pt-2" style={{ minHeight: 0, flex: "1 1 0" }}>
        {/* graph — takes most space */}
        <div style={{ flex: "1 1 0", minWidth: 0 }}>
          <GraphCanvas
            statuses={statuses}
            activeEdge={activeEdge}
            onNodeClick={setSelectedNode}
            selectedNode={selectedNode}
          />
        </div>
        {/* inspector — fixed width */}
        <div style={{ width: 240, flexShrink: 0 }}>
          <Inspector selectedNode={selectedNode} statuses={statuses} logs={logs} />
        </div>
      </div>

      {/* ── row 2: activity + output ── */}
      <div className="d-flex gap-2 px-2 pt-2" style={{ height: 220, flexShrink: 0 }}>
        <div style={{ flex: "1 1 0", minWidth: 0 }}>
          <ActivityFeed logs={logs} />
        </div>
        <div style={{ flex: "1 1 0", minWidth: 0 }}>
          <OutputPanel finalOutput={finalOutput} />
        </div>
      </div>

      {/* ── row 3: timeline + metrics ── */}
      <div className="d-flex gap-2 px-2 pt-2 pb-2" style={{ height: 64, flexShrink: 0 }}>
        <div style={{ flex: "1 1 0", minWidth: 0 }}>
          <Timeline logs={logs} />
        </div>
        <div style={{ flexShrink: 0 }}>
          <MetricsHUD logs={logs} running={running} wsConnected={wsConnected} />
        </div>
      </div>
    </div>
  )
}
