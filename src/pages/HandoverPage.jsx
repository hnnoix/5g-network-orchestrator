import { useState, useCallback, useRef, useEffect } from 'react'
import { Server, Radio, Smartphone, Play, Square, Zap, ArrowRightLeft, CheckCircle2, Clock, Activity, Signal, Cpu } from 'lucide-react'
import { useNetwork } from '../context/NetworkContext'

// ─── Status colour palette ───────────────────────────────
const STATUS_COLOR = {
  connected:  { dot: 'bg-emerald-500', label: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', accent: '#10b981', glow: 'rgba(16,185,129,0.4)', text: 'CONNECTED' },
  queue:      { dot: 'bg-amber-400',   label: 'text-amber-400',   bg: 'bg-amber-400/10',   border: 'border-amber-400/30',   accent: '#f59e0b', glow: 'rgba(245,158,11,0.4)', text: 'QUEUE' },
  online:     { dot: 'bg-emerald-500', label: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', accent: '#10b981', glow: 'rgba(16,185,129,0.4)', text: 'RUNNING' },
  connecting: { dot: 'bg-amber-500',   label: 'text-amber-500',   bg: 'bg-amber-500/10',   border: 'border-amber-500/30',   accent: '#f59e0b', glow: 'rgba(245,158,11,0.4)', text: 'STARTING' },
  offline:    { dot: 'bg-rose-500',    label: 'text-rose-500',    bg: 'bg-rose-500/10',    border: 'border-rose-500/20',    accent: '#f43f5e', glow: 'rgba(244,63,94,0.3)',  text: 'STOPPED' },
}

function normaliseStatus(raw) {
  if (!raw) return 'offline'
  const s = String(raw).toLowerCase()
  if (s === 'connected') return 'connected'
  if (s === 'queue' || s === 'queued') return 'queue'
  if (s === 'running' || s === 'online') return 'online'
  if (s === 'starting' || s === 'connecting' || s === 'loading') return 'connecting'
  return 'offline'
}

/* ─── Topology node card ─────────────────────────────── */
function TopologyNode({ icon: Icon, label, subtitle, address, status, accentColor, nodeKey, onAction, showControls, isServing }) {
  const sc = STATUS_COLOR[status] ?? STATUS_COLOR.offline
  const isConnected = status === 'connected'
  const isQueue = status === 'queue'
  const isOnline = status === 'online'
  const alive = isConnected || isOnline
  const connecting = status === 'connecting'

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div
        className={`flex flex-col items-center gap-3 p-5 rounded-2xl transition-all duration-300 relative overflow-hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border shadow-lg hover:-translate-y-1 w-[200px] ${
          isServing ? 'ring-2 ring-emerald-500/60 shadow-emerald-500/15' : ''
        } ${isQueue ? 'ring-2 ring-amber-500/50 shadow-amber-500/15' : ''} ${sc.border}`}
        style={{ boxShadow: `0 8px 26px ${sc.glow}` }}
      >
        {/* Glow radial backdrop */}
        <div
          className="absolute inset-0 pointer-events-none rounded-2xl"
          style={{ background: `radial-gradient(ellipse 80% 60% at 50% 0%, ${sc.accent}14 0%, transparent 70%)` }}
        />

        {/* Serving / Standby badge on top-right */}
        {isServing && (
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[9px] font-mono font-bold text-emerald-500 uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            Serving
          </div>
        )}
        {isQueue && (
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-[9px] font-mono font-bold text-amber-500 uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Queue
          </div>
        )}

        <div className="relative z-10 mt-1">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 ${
              alive ? 'node-pulse' : ''
            } ${isQueue ? 'border-dashed border-amber-500/50' : ''}`}
            style={{
              background: `radial-gradient(circle at 30% 30%, ${sc.accent}26 0%, ${sc.accent}0d 100%)`,
              border: `1px solid ${sc.accent}50`,
            }}
          >
            <Icon className="w-6 h-6 transition-all" style={{ color: sc.accent }} />
          </div>
          {alive && (
            <div
              className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2"
              style={{ background: '#10b981', borderColor: '#07080c', boxShadow: '0 0 10px rgba(16,185,129,0.8)', animation: 'pulse 2s ease-in-out infinite' }}
            />
          )}
          {isQueue && (
            <div
              className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2"
              style={{ background: '#f59e0b', borderColor: '#07080c', boxShadow: '0 0 10px rgba(245,158,11,0.8)', animation: 'pulse 2s ease-in-out infinite' }}
            />
          )}
          {connecting && (
            <div
              className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2"
              style={{ background: '#f59e0b', borderColor: '#07080c', boxShadow: '0 0 10px rgba(245,158,11,0.8)', animation: 'pulse 1s ease-in-out infinite' }}
            />
          )}
        </div>

        <div className="text-center z-10 relative w-full">
          <div className="text-[13.5px] tracking-tight font-bold text-slate-900 dark:text-white transition-colors truncate">
            {label}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 font-semibold transition-colors italic">
            {subtitle}
          </div>
          {address && (
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5 font-semibold transition-colors">
              {address}
            </div>
          )}
          <div
            className={`mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest ${sc.bg} ${sc.label} border ${sc.border}`}
          >
            <span className="relative flex h-1.5 w-1.5">
              {(alive || connecting || isQueue) && (
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${sc.dot}`} />
              )}
              <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${sc.dot}`} />
            </span>
            {sc.text}
          </div>
        </div>
      </div>

      {/* Inline controls */}
      {showControls && onAction && (
        <div className="flex items-center gap-1.5 z-20">
          <button
            onClick={() => onAction(nodeKey, 'start')}
            disabled={status === 'online' || status === 'connecting' || status === 'connected' || status === 'queue'}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold disabled:opacity-35 transition-all duration-200 bg-slate-900 text-white hover:bg-black dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 shadow-sm"
          >
            <Play className="w-3 h-3 fill-current" /> Start
          </button>
          <button
            onClick={() => onAction(nodeKey, 'stop')}
            disabled={status === 'offline'}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold disabled:opacity-35 transition-all duration-200 bg-white border border-slate-200 text-slate-900 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-white dark:hover:bg-slate-700 shadow-sm"
          >
            <Square className="w-3 h-3 fill-current" /> Stop
          </button>
        </div>
      )}
    </div>
  )
}

/* ─── Status legend ──────────────────────────────────── */
function StatusLegend() {
  const items = [
    { color: '#10b981', label: 'Connected (Serving)' },
    { color: '#f59e0b', label: 'Queue (Standby)' },
    { color: '#64748b', label: 'Stopped' },
  ]
  return (
    <div className="flex items-center gap-3.5 flex-wrap">
      {items.map(({ color, label }) => (
        <div key={label} className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}66` }} />
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 font-semibold">{label}</span>
        </div>
      ))}
    </div>
  )
}

/* ═════════════════════════════════════════════════════════
   HANDOVER PAGE
═════════════════════════════════════════════════════════ */
export default function HandoverPage() {
  const {
    coreStatus, setCoreStatus,
    gnb0Status, setGnb0Status,
    gnb1Status, setGnb1Status,
    ueStatus, setUeStatus,
  } = useNetwork()

  const [handoverLoading, setHandoverLoading] = useState(false)
  const [handoverResult, setHandoverResult] = useState(null)

  // References for measuring exact connection line endpoints
  const containerRef = useRef(null)
  const coreRef = useRef(null)
  const gnb0Ref = useRef(null)
  const gnb1Ref = useRef(null)
  const ueRef = useRef(null)
  const [coords, setCoords] = useState(null)

  const updateCoords = useCallback(() => {
    if (!containerRef.current || !coreRef.current || !gnb0Ref.current || !gnb1Ref.current || !ueRef.current) return
    const c = containerRef.current.getBoundingClientRect()
    const core = coreRef.current.getBoundingClientRect()
    const g0 = gnb0Ref.current.getBoundingClientRect()
    const g1 = gnb1Ref.current.getBoundingClientRect()
    const ue = ueRef.current.getBoundingClientRect()

    setCoords({
      width: c.width,
      height: c.height,
      coreRight:  { x: core.right - c.left, y: core.top + (core.height * 0.42) - c.top },
      gnb0Left:   { x: g0.left - c.left,    y: g0.top + (g0.height * 0.42) - c.top },
      gnb0Right:  { x: g0.right - c.left,   y: g0.top + (g0.height * 0.42) - c.top },
      gnb0Bottom: { x: g0.left + g0.width / 2 - c.left, y: g0.bottom - c.top },
      gnb1Left:   { x: g1.left - c.left,    y: g1.top + (g1.height * 0.42) - c.top },
      gnb1Right:  { x: g1.right - c.left,   y: g1.top + (g1.height * 0.42) - c.top },
      gnb1Top:    { x: g1.left + g1.width / 2 - c.left, y: g1.top - c.top },
      ueLeft:     { x: ue.left - c.left,    y: ue.top + (ue.height * 0.42) - c.top },
    })
  }, [])

  useEffect(() => {
    updateCoords()
    const ro = new ResizeObserver(() => updateCoords())
    if (containerRef.current) ro.observe(containerRef.current)
    window.addEventListener('resize', updateCoords)
    const t = setTimeout(updateCoords, 150)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', updateCoords)
      clearTimeout(t)
    }
  }, [updateCoords, gnb0Status, gnb1Status, ueStatus, coreStatus])

  /* ── Fetch statuses from backend ──────────────────────── */
  const fetchStatus = useCallback(async () => {
    try {
      const [r0, r1, ru] = await Promise.all([
        fetch('/api/binary/gnb0/status').then(r => r.json()),
        fetch('/api/binary/gnb1/status').then(r => r.json()),
        fetch('/api/binary/ue/status').then(r => r.json()),
      ])
      if (r0.success) setGnb0Status(normaliseStatus(r0.status))
      if (r1.success) setGnb1Status(normaliseStatus(r1.status))
      if (ru.success) setUeStatus(normaliseStatus(ru.status))
    } catch (e) { console.error(e) }
  }, [setGnb0Status, setGnb1Status, setUeStatus])

  /* ── Node action handler ──────────────────────────────── */
  const handleAction = async (node, action) => {
    // Optimistic UI
    if (action === 'start') {
      if (node === 'gnb0') setGnb0Status('connecting')
      else if (node === 'gnb1') setGnb1Status('connecting')
      else if (node === 'ue') setUeStatus('connecting')
      else if (node === 'core') setCoreStatus('online')
    } else if (action === 'stop' && node === 'core') {
      setCoreStatus('offline')
    }

    try {
      await fetch(`/api/binary/${node}/${action}`)
      if (node === 'core') {
        setCoreStatus(action === 'start' ? 'online' : 'offline')
      }
      fetchStatus()
    } catch (e) { console.error(e) }
  }

  /* ── Trigger handover ─────────────────────────────────── */
  const triggerHandover = async () => {
    setHandoverLoading(true)
    setHandoverResult(null)
    try {
      const res = await fetch('/api/binary/handover')
      const data = await res.json()
      if (data.success) {
        setHandoverResult('success')
        if (data.state && data.state.status) {
          if (data.state.status.gnb0) setGnb0Status(normaliseStatus(data.state.status.gnb0))
          if (data.state.status.gnb1) setGnb1Status(normaliseStatus(data.state.status.gnb1))
          if (data.state.status.ue) setUeStatus(normaliseStatus(data.state.status.ue))
        } else {
          // Fallback optimistic flip
          if (gnb0Status === 'connected') {
            setGnb0Status('queue')
            setGnb1Status('connected')
          } else {
            setGnb0Status('connected')
            setGnb1Status('queue')
          }
        }
      } else {
        setHandoverResult('error')
      }
    } catch {
      setHandoverResult('error')
    } finally {
      setHandoverLoading(false)
      setTimeout(() => setHandoverResult(null), 4000)
    }
  }

  const isNodeRunning = (s) => s === 'online' || s === 'connected' || s === 'queue'
  const anyOnline = isNodeRunning(gnb0Status) || isNodeRunning(gnb1Status) || isNodeRunning(ueStatus) || coreStatus === 'online'
  const canHandover = isNodeRunning(gnb0Status) && isNodeRunning(gnb1Status) && isNodeRunning(ueStatus)

  // Serving cell state
  const isGnb0Serving = gnb0Status === 'connected'
  const isGnb1Serving = gnb1Status === 'connected'

  // Workflow stepper active stage (1 to 4)
  let workflowStep = 1
  if (isNodeRunning(gnb0Status) && !isNodeRunning(ueStatus)) workflowStep = 2
  else if (isNodeRunning(gnb0Status) && isNodeRunning(ueStatus) && !isNodeRunning(gnb1Status)) workflowStep = 3
  else if (isNodeRunning(gnb0Status) && isNodeRunning(ueStatus) && isNodeRunning(gnb1Status) && !isGnb1Serving) workflowStep = 4
  else if (isGnb1Serving) workflowStep = 4

  // Helper to build smooth S-curve path between two points
  const makeBezier = (p1, p2) => {
    if (!p1 || !p2) return ''
    const dx = (p2.x - p1.x) * 0.5
    return `M ${p1.x} ${p1.y} C ${p1.x + dx} ${p1.y}, ${p2.x - dx} ${p2.y}, ${p2.x} ${p2.y}`
  }

  // Midpoints for placing connector badges
  const midPoint = (p1, p2) => {
    if (!p1 || !p2) return { x: 0, y: 0 }
    return { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }
  }

  return (
    <div className="p-6 animate-fade-in space-y-6">

      {/* ── Workflow Stepper Guide ────────────────────────── */}
      <div className="rounded-2xl p-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-500" />
            <span className="text-[12px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Handover Workflow Sequence
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {isGnb1Serving ? 'Stage 4 / 4: Handover Completed' : `Stage ${workflowStep} / 4`}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {[
            {
              step: 1,
              title: '1. Start gNB Cell 1',
              desc: 'NR softmodem PCI:0 initialized',
              done: isNodeRunning(gnb0Status),
              active: workflowStep === 1,
            },
            {
              step: 2,
              title: '2. Start nrUE',
              desc: 'Connects to gNB Cell 1',
              done: isNodeRunning(ueStatus) && (isGnb0Serving || isGnb1Serving),
              active: workflowStep === 2,
            },
            {
              step: 3,
              title: '3. Start gNB Cell 2',
              desc: 'Target cell enters Queue state',
              done: isNodeRunning(gnb1Status),
              active: workflowStep === 3,
            },
            {
              step: 4,
              title: '4. Trigger Handover',
              desc: 'gNB 2 Connected • gNB 1 Queue',
              done: isGnb1Serving,
              active: workflowStep === 4,
            },
          ].map((st) => (
            <div
              key={st.step}
              className={`p-3 rounded-xl border transition-all duration-300 ${
                st.done
                  ? 'bg-emerald-500/10 border-emerald-500/30 dark:bg-emerald-500/5'
                  : st.active
                  ? 'bg-amber-500/10 border-amber-500/40 ring-1 ring-amber-500/30'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[12px] font-bold ${st.done ? 'text-emerald-500' : st.active ? 'text-amber-500' : 'text-slate-500'}`}>
                  {st.title}
                </span>
                {st.done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Clock className={`w-3.5 h-3.5 ${st.active ? 'text-amber-500 animate-pulse' : 'text-slate-400'}`} />
                )}
              </div>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{st.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Network Topology Card ─────────────────────────── */}
      <div className="rounded-2xl p-6 relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl transition-all duration-300">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(124,106,255,0.06) 0%, transparent 70%)' }}
        />
        <div className="absolute inset-0 grid-bg-dense opacity-30 pointer-events-none" />

        {/* Card Header */}
        <div className="flex items-center justify-between mb-8 relative z-10 flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
              style={{ background: 'rgba(0,232,92,0.1)', border: '1px solid rgba(0,232,92,0.25)', boxShadow: '0 0 20px rgba(0,232,92,0.15)' }}
            >
              <Zap style={{ color: 'var(--neon)', width: '20px', height: '20px' }} />
            </div>
            <div>
              <h2 className="text-[17px] tracking-tight font-bold text-slate-900 dark:text-white">
                5G Dual-gNB Inter-Cell Topology
              </h2>
              <p className="text-[12px] text-slate-500 dark:text-slate-400 font-mono font-medium">
                Dual Cell (PCI 0 & PCI 1) + nrUE (RF-SIM) + Open5GS Core
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <StatusLegend />
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <span className="relative flex h-2 w-2">
                {anyOnline && <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-500" />}
                <span className={`relative inline-flex rounded-full h-2 w-2 ${anyOnline ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-slate-400'}`} />
              </span>
              <span className="text-[10.5px] font-mono text-slate-600 dark:text-slate-300 font-semibold">
                {anyOnline ? 'Network Operational' : 'All Nodes Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* ── 3-Column Topology Container with SVG Connectors ── */}
        <div
          ref={containerRef}
          className="relative z-10 py-10 px-4 min-h-[560px] overflow-x-auto flex items-center justify-center"
        >
          {/* SVG Connection Lines Overlay */}
          {coords && (
            <svg
              className="absolute inset-0 pointer-events-none w-full h-full z-0"
              style={{ minWidth: '850px' }}
            >
              <defs>
                <filter id="glow-green" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="glow-blue" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="glow-amber" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* 1. Core ➔ gNB Cell 1 (N2 / N3) */}
              {(() => {
                const p = makeBezier(coords.coreRight, coords.gnb0Left)
                const active = coreStatus === 'online' && isNodeRunning(gnb0Status)
                const color = active ? '#0094ff' : '#475569'
                return (
                  <g key="core-gnb0">
                    <path d={p} fill="none" stroke={color} strokeWidth="6" strokeOpacity={active ? 0.15 : 0.05} />
                    <path
                      d={p}
                      fill="none"
                      stroke={color}
                      strokeWidth="2"
                      strokeDasharray="6 4"
                      strokeOpacity={active ? 0.85 : 0.25}
                      className={active ? 'ho-flowing-dash' : ''}
                    />
                    {active && (
                      <circle r="4" fill="#0094ff" filter="url(#glow-blue)">
                        <animateMotion path={p} dur="2.4s" repeatCount="indefinite" />
                      </circle>
                    )}
                  </g>
                )
              })()}

              {/* 2. Core ➔ gNB Cell 2 (N2 / N3) */}
              {(() => {
                const p = makeBezier(coords.coreRight, coords.gnb1Left)
                const active = coreStatus === 'online' && isNodeRunning(gnb1Status)
                const color = active ? '#0094ff' : '#475569'
                return (
                  <g key="core-gnb1">
                    <path d={p} fill="none" stroke={color} strokeWidth="6" strokeOpacity={active ? 0.15 : 0.05} />
                    <path
                      d={p}
                      fill="none"
                      stroke={color}
                      strokeWidth="2"
                      strokeDasharray="6 4"
                      strokeOpacity={active ? 0.85 : 0.25}
                      className={active ? 'ho-flowing-dash' : ''}
                    />
                    {active && (
                      <circle r="4" fill="#0094ff" filter="url(#glow-blue)">
                        <animateMotion path={p} dur="2.4s" repeatCount="indefinite" />
                      </circle>
                    )}
                  </g>
                )
              })()}

              {/* 3. gNB Cell 1 ➔ nrUE (Uu RF-SIM) */}
              {(() => {
                const p = makeBezier(coords.gnb0Right, coords.ueLeft)
                const isServing = isGnb0Serving
                const isQueue = gnb0Status === 'queue'
                const active = isServing && isNodeRunning(ueStatus)
                const color = isServing ? '#10b981' : isQueue ? '#f59e0b' : '#475569'
                return (
                  <g key="gnb0-ue">
                    <path d={p} fill="none" stroke={color} strokeWidth="6" strokeOpacity={active ? 0.25 : isQueue ? 0.15 : 0.05} />
                    <path
                      d={p}
                      fill="none"
                      stroke={color}
                      strokeWidth={active ? 2.5 : 1.75}
                      strokeDasharray={isQueue ? '4 4' : '7 4'}
                      strokeOpacity={active ? 0.95 : isQueue ? 0.75 : 0.25}
                      className={active ? 'ho-flowing-dash' : isQueue ? 'ho-flowing-dash' : ''}
                    />
                    {active && (
                      <circle r="4.5" fill="#10b981" filter="url(#glow-green)">
                        <animateMotion path={p} dur="2s" repeatCount="indefinite" />
                      </circle>
                    )}
                    {isQueue && (
                      <circle r="3.5" fill="#f59e0b" filter="url(#glow-amber)">
                        <animateMotion path={p} dur="4s" repeatCount="indefinite" />
                      </circle>
                    )}
                  </g>
                )
              })()}

              {/* 4. gNB Cell 2 ➔ nrUE (Uu RF-SIM) */}
              {(() => {
                const p = makeBezier(coords.gnb1Right, coords.ueLeft)
                const isServing = isGnb1Serving
                const isQueue = gnb1Status === 'queue'
                const active = isServing && isNodeRunning(ueStatus)
                const color = isServing ? '#10b981' : isQueue ? '#f59e0b' : '#475569'
                return (
                  <g key="gnb1-ue">
                    <path d={p} fill="none" stroke={color} strokeWidth="6" strokeOpacity={active ? 0.25 : isQueue ? 0.15 : 0.05} />
                    <path
                      d={p}
                      fill="none"
                      stroke={color}
                      strokeWidth={active ? 2.5 : 1.75}
                      strokeDasharray={isQueue ? '4 4' : '7 4'}
                      strokeOpacity={active ? 0.95 : isQueue ? 0.75 : 0.25}
                      className={active ? 'ho-flowing-dash' : isQueue ? 'ho-flowing-dash' : ''}
                    />
                    {active && (
                      <circle r="4.5" fill="#10b981" filter="url(#glow-green)">
                        <animateMotion path={p} dur="2s" repeatCount="indefinite" />
                      </circle>
                    )}
                    {isQueue && (
                      <circle r="3.5" fill="#f59e0b" filter="url(#glow-amber)">
                        <animateMotion path={p} dur="4s" repeatCount="indefinite" />
                      </circle>
                    )}
                  </g>
                )
              })()}

              {/* 5. gNB Cell 1 ◄──► gNB Cell 2 (Vertical Xn HO Line) */}
              {(() => {
                const p = `M ${coords.gnb0Bottom.x} ${coords.gnb0Bottom.y} L ${coords.gnb1Top.x} ${coords.gnb1Top.y}`
                const active = isNodeRunning(gnb0Status) && isNodeRunning(gnb1Status)
                const color = active ? '#a78bfa' : '#475569'
                return (
                  <g key="gnb-intercell">
                    <path d={p} fill="none" stroke={color} strokeWidth="5" strokeOpacity={active ? 0.15 : 0.05} />
                    <path
                      d={p}
                      fill="none"
                      stroke={color}
                      strokeWidth="2"
                      strokeDasharray="4 4"
                      strokeOpacity={active ? 0.75 : 0.2}
                      className={active ? 'ho-flowing-dash' : ''}
                    />
                  </g>
                )
              })()}
            </svg>
          )}

          {/* HTML Badges placed along connection curves */}
          {coords && (
            <div className="absolute inset-0 pointer-events-none z-10">
              {/* Badge 1: Core ➔ gNB 1 */}
              {(() => {
                const m = midPoint(coords.coreRight, coords.gnb0Left)
                const active = coreStatus === 'online' && isNodeRunning(gnb0Status)
                return (
                  <div
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                    style={{ left: m.x, top: m.y }}
                  >
                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wider backdrop-blur-md border shadow-sm ${
                        active
                          ? 'bg-blue-500/15 border-blue-500/30 text-blue-500 dark:text-blue-400'
                          : 'bg-slate-100/80 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-400'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-blue-500 shadow-[0_0_6px_#0094ff]' : 'bg-slate-400'}`} />
                      N2 / N3 (Cell 1)
                    </div>
                  </div>
                )
              })()}

              {/* Badge 2: Core ➔ gNB 2 */}
              {(() => {
                const m = midPoint(coords.coreRight, coords.gnb1Left)
                const active = coreStatus === 'online' && isNodeRunning(gnb1Status)
                return (
                  <div
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                    style={{ left: m.x, top: m.y }}
                  >
                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wider backdrop-blur-md border shadow-sm ${
                        active
                          ? 'bg-blue-500/15 border-blue-500/30 text-blue-500 dark:text-blue-400'
                          : 'bg-slate-100/80 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-400'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-blue-500 shadow-[0_0_6px_#0094ff]' : 'bg-slate-400'}`} />
                      N2 / N3 (Cell 2)
                    </div>
                  </div>
                )
              })()}

              {/* Badge 3: gNB 1 ➔ nrUE */}
              {(() => {
                const m = midPoint(coords.gnb0Right, coords.ueLeft)
                const isServing = isGnb0Serving
                const isQueue = gnb0Status === 'queue'
                return (
                  <div
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                    style={{ left: m.x, top: m.y }}
                  >
                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wider backdrop-blur-md border shadow-sm ${
                        isServing
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500 shadow-emerald-500/20'
                          : isQueue
                          ? 'bg-amber-500/15 border-amber-500/35 text-amber-500'
                          : 'bg-slate-100/80 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-400'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isServing
                            ? 'bg-emerald-500 shadow-[0_0_8px_#10b981] animate-ping'
                            : isQueue
                            ? 'bg-amber-500'
                            : 'bg-slate-400'
                        }`}
                      />
                      {isServing ? 'Uu • ACTIVE' : isQueue ? 'Uu • QUEUE' : 'Uu (RF-SIM)'}
                    </div>
                  </div>
                )
              })()}

              {/* Badge 4: gNB 2 ➔ nrUE */}
              {(() => {
                const m = midPoint(coords.gnb1Right, coords.ueLeft)
                const isServing = isGnb1Serving
                const isQueue = gnb1Status === 'queue'
                return (
                  <div
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                    style={{ left: m.x, top: m.y }}
                  >
                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wider backdrop-blur-md border shadow-sm ${
                        isServing
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500 shadow-emerald-500/20'
                          : isQueue
                          ? 'bg-amber-500/15 border-amber-500/35 text-amber-500'
                          : 'bg-slate-100/80 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-400'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isServing
                            ? 'bg-emerald-500 shadow-[0_0_8px_#10b981] animate-ping'
                            : isQueue
                            ? 'bg-amber-500'
                            : 'bg-slate-400'
                        }`}
                      />
                      {isServing ? 'Uu • ACTIVE' : isQueue ? 'Uu • QUEUE' : 'Uu (RF-SIM)'}
                    </div>
                  </div>
                )
              })()}
            </div>
          )}

          {/* 3-Column Node Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-24 items-center justify-items-center relative z-20 w-full max-w-4xl mx-auto">
            {/* ── Left Column: HNNOIX Core ── */}
            <div ref={coreRef} className="flex justify-center items-center w-full">
              <TopologyNode
                icon={Server}
                label="HNNOIX Core"
                subtitle="Open5GS AMF/UPF"
                address="127.0.0.5:38412"
                status={coreStatus}
                accentColor="#0094ff"
                nodeKey="core"
                onAction={handleAction}
                showControls={true}
              />
            </div>

            {/* ── Center Column: gNB Cell 1 (top) + Xn Bridge + gNB Cell 2 (bottom) ── */}
            <div className="flex flex-col items-center gap-6 w-full">
              {/* gNB Cell 1 */}
              <div ref={gnb0Ref}>
                <TopologyNode
                  icon={Radio}
                  label="gNB Cell 1"
                  subtitle="NR-SOFTMODEM (PCI:0)"
                  address="127.0.0.6:38411"
                  status={gnb0Status}
                  accentColor="#f43f5e"
                  nodeKey="gnb0"
                  onAction={handleAction}
                  showControls={true}
                  isServing={isGnb0Serving}
                />
              </div>

              {/* Xn Inter-cell Handover Link Indicator */}
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100/90 dark:bg-slate-800/90 backdrop-blur-md border border-violet-500/30 text-violet-600 dark:text-violet-400 shadow-sm z-20">
                <ArrowRightLeft className="w-3.5 h-3.5 animate-pulse" />
                <span className="text-[10px] font-mono font-bold tracking-wider uppercase">
                  Xn Inter-Cell Handover Bridge
                </span>
              </div>

              {/* gNB Cell 2 */}
              <div ref={gnb1Ref}>
                <TopologyNode
                  icon={Radio}
                  label="gNB Cell 2"
                  subtitle="NR-SOFTMODEM (PCI:1)"
                  address="127.0.0.6:38412"
                  status={gnb1Status}
                  accentColor="#f59e0b"
                  nodeKey="gnb1"
                  onAction={handleAction}
                  showControls={true}
                  isServing={isGnb1Serving}
                />
              </div>
            </div>

            {/* ── Right Column: nrUE Handset ── */}
            <div ref={ueRef} className="flex justify-center items-center w-full">
              <TopologyNode
                icon={Smartphone}
                label="nrUE (Handset)"
                subtitle="IMSI: 999700000000001"
                address="Band n78 (3.619 GHz)"
                status={ueStatus}
                accentColor="#a78bfa"
                nodeKey="ue"
                onAction={handleAction}
                showControls={true}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Serving Cell & Radio Telemetry Cards ──────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Serving Cell */}
        <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Primary Cell (PCell)
              </div>
              <div className="text-[14px] font-bold text-slate-900 dark:text-white mt-0.5">
                {isGnb0Serving ? 'gNB Cell 1 (PCI 0)' : isGnb1Serving ? 'gNB Cell 2 (PCI 1)' : 'No Cell Serving'}
              </div>
            </div>
          </div>
          <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold ${isGnb0Serving || isGnb1Serving ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
            {isGnb0Serving || isGnb1Serving ? 'CONNECTED' : 'STANDBY'}
          </span>
        </div>

        {/* Queued Target Cell */}
        <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-500/10 border border-amber-500/20 text-amber-500">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Handover Target Cell
              </div>
              <div className="text-[14px] font-bold text-slate-900 dark:text-white mt-0.5">
                {gnb1Status === 'queue' ? 'gNB Cell 2 (PCI 1)' : gnb0Status === 'queue' ? 'gNB Cell 1 (PCI 0)' : 'Not in Queue'}
              </div>
            </div>
          </div>
          <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold ${gnb1Status === 'queue' || gnb0Status === 'queue' ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
            {gnb1Status === 'queue' || gnb0Status === 'queue' ? 'IN QUEUE' : 'OFFLINE'}
          </span>
        </div>

        {/* Radio Link Protocol */}
        <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-violet-500/10 border border-violet-500/20 text-violet-500">
              <Signal className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Radio Access Protocol
              </div>
              <div className="text-[14px] font-bold text-slate-900 dark:text-white mt-0.5">
                3GPP Rel-16 N2-HO
              </div>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-violet-500/15 text-violet-500 border border-violet-500/30">
            RF-SIM
          </span>
        </div>
      </div>

      {/* ── Handover Telemetry & Control Card ─────────────── */}
      <div className="rounded-2xl p-6 relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl transition-all duration-300">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 100%, rgba(167,139,250,0.08) 0%, transparent 70%)' }}
        />

        <div className="flex items-center justify-between relative z-10 flex-wrap gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg"
              style={{ background: 'rgba(167,139,250,0.12)', border: '1px solid rgba(167,139,250,0.3)', boxShadow: '0 0 20px rgba(167,139,250,0.2)' }}
            >
              <ArrowRightLeft style={{ color: '#a78bfa', width: '22px', height: '22px' }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[17px] tracking-tight font-bold text-slate-900 dark:text-white">
                  N2 Inter-Cell Handover Control
                </h2>
                {canHandover && (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-violet-500/10 text-violet-500 border border-violet-500/20 uppercase tracking-wider">
                    Ready
                  </span>
                )}
              </div>
              <p className="text-[12px] text-slate-500 dark:text-slate-400 font-mono font-medium mt-0.5">
                {isGnb0Serving && gnb1Status === 'queue'
                  ? 'Active: gNB Cell 1 is serving UE. gNB Cell 2 is in Queue state — Ready for N2 Trigger.'
                  : isGnb1Serving && gnb0Status === 'queue'
                  ? 'Handover Completed: gNB Cell 2 is serving UE. gNB Cell 1 transitioned to Queue state.'
                  : 'Requires gNB Cell 1, UE, and gNB Cell 2 to be started.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 relative z-10">
            {handoverResult === 'success' && (
              <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 animate-fade-in">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                <span className="text-[12px] font-bold text-emerald-500">Handover command transmitted</span>
              </div>
            )}
            {handoverResult === 'error' && (
              <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 animate-fade-in">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span className="text-[12px] font-bold text-rose-500">Handover command failed</span>
              </div>
            )}

            <button
              onClick={triggerHandover}
              disabled={!canHandover || handoverLoading}
              className="flex items-center gap-2 px-6 py-3 rounded-xl text-[13px] font-bold transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed btn-shimmer relative overflow-hidden shadow-lg"
              style={{
                background: canHandover
                  ? 'linear-gradient(135deg, #7c6aff 0%, #a78bfa 100%)'
                  : 'rgba(100,116,139,0.2)',
                color: canHandover ? '#fff' : '#64748b',
                boxShadow: canHandover
                  ? '0 4px 20px rgba(124,106,255,0.4), 0 0 0 1px rgba(124,106,255,0.25)'
                  : 'none',
              }}
            >
              {handoverLoading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="32" strokeDashoffset="8" />
                  </svg>
                  Transmitting Handover...
                </>
              ) : (
                <>
                  <ArrowRightLeft className="w-4 h-4" />
                  {isGnb1Serving ? 'Trigger Handover: Cell 2 → Cell 1' : 'Trigger N2 Handover: Cell 1 → Cell 2'}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Info Banner when not yet ready */}
        {!canHandover && (
          <div className="mt-4 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-amber-500/5 border border-amber-500/20 relative z-10">
            <Zap className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-[11.5px] text-amber-600 dark:text-amber-400 font-semibold">
              Workflow Guide: Start gNB Cell 1, start nrUE (enters Connected state), then start gNB Cell 2 (enters Queue state).
            </span>
          </div>
        )}
      </div>

    </div>
  )
}
