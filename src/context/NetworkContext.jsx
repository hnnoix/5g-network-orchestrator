import { createContext, useContext, useState, useEffect, useRef } from 'react'

function normaliseStatus(raw) {
  if (!raw) return 'offline'
  const s = String(raw).toLowerCase()
  if (s === 'connected') return 'connected'
  if (s === 'queue' || s === 'queued') return 'queue'
  if (s === 'running' || s === 'online') return 'online'
  if (s === 'starting' || s === 'connecting' || s === 'loading') return 'connecting'
  return 'offline'
}

/* ─── Connection event regex patterns ──────────────────── */
const NGAP_HANDSHAKE_REGEX = /\[NGAP\]\s+Received NGSetupResponse from AMF/
const GNB_READY_REGEX = /\[PHY\]\s+Command line parameters for OAI UE:\s+-C\s+\d+\s+-r\s+\d+\s+--numerology\s+\d+\s+--ssb\s+\d+/
const UE_GNB_CONNECTED_REGEX = /Received RRCReconfigurationComplete/
const UE_EXITED_REGEX = /Remove UE/
const GNB_EXITED_REGEX = /Returned from ITTI signal handler/
const RRC_CONNECTED_REGEX = /State\s*=\s*NR_RRC_CONNECTED/

const NetworkContext = createContext(null)

export function NetworkProvider({ children }) {
  // ── Metrics parsed from WS logs ───────────────────────
  const [rsrp, setRsrp]       = useState(null)   // number | null
  const [latency, setLatency] = useState(null)   // number | null
  const [throughput, setThroughput] = useState(null) // string | null
  const [coreStatus, setCoreStatus] = useState('offline')
  const [gnbStatus, setGnbStatus] = useState('offline')
  const [gnb0Status, setGnb0Status] = useState('offline')
  const [gnb1Status, setGnb1Status] = useState('offline')
  const [ueStatus, setUeStatus]   = useState('offline')

  // ── Connection state tracked via log matching ─────────
  // These are the authoritative states that persist across page navigation.
  // Values: 'disconnected' | 'handshake' | 'ready' | 'connected'
  const [gnbConnectionState, setGnbConnectionState] = useState('disconnected')
  // Values: 'disconnected' | 'connected'
  const [ueConnectionState, setUeConnectionState] = useState('disconnected')
  // Values: 'idle' | 'connected'
  const [rrcState, setRrcState] = useState('idle')

  // ── WS log stream – shared single connection ──────────
  const wsRef = useRef(null)
  const [logs, setLogs] = useState([])

  const MAX_LOGS = 2000
  let logCounter = useRef(1)

  useEffect(() => {
    let ws
    const connect = () => {
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const wsHost = window.location.hostname || 'localhost'
      ws = new WebSocket(`${wsProtocol}//${wsHost}:3000`)
      wsRef.current = ws

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          
          if (data.type === 'status') {
            const norm = normaliseStatus(data.status)
            if (data.process === 'gnb') setGnbStatus(norm)
            if (data.process === 'gnb0') setGnb0Status(norm)
            if (data.process === 'gnb1') setGnb1Status(norm)
            if (data.process === 'ue' || data.process === 'nrUE') setUeStatus(norm)
            // Don't return here! We want to log the status change too.
          }

          if (data.type !== 'log' && data.type !== 'status') return

          // If it's a status message, format it specially
          let raw = data.message || ''
          if (data.type === 'status') {
            raw = `[STATUS] Process ${data.process} is now ${data.status}`
          }

          // ── Metric Extraction ─────────────────────────
          // RSRP: "serving_RSRP=-95 dBm" or "RSRP: -95"
          const rsrpMatch = raw.match(/serving_RSRP=(-?\d+)\s*dBm/i)
            || raw.match(/RSRP[:\s=]+(-?\d+)/i)
          if (rsrpMatch) setRsrp(Number(rsrpMatch[1]))

          // Latency: "time=18 ms" or "rtt min/avg/max"
          const latMatch = raw.match(/time[=\s]+([\d.]+)\s*ms/i)
          if (latMatch) setLatency(Number(latMatch[1]))

          // Throughput: "DL: 12.3 Mbps" or "throughput=8.4 Mbps"
          const tputMatch = raw.match(/(?:DL|throughput)[:\s=]+([\d.]+)\s*(Mbps|kbps)/i)
          if (tputMatch) setThroughput(`${tputMatch[1]} ${tputMatch[2]}`)

          // ── Connection event detection ─────────────────
          // Disconnect events
          if (GNB_EXITED_REGEX.test(raw)) {
            setGnbConnectionState('disconnected')
            setUeConnectionState('disconnected')
            setRrcState('idle')
          } else if (UE_EXITED_REGEX.test(raw)) {
            setUeConnectionState('disconnected')
            setRrcState('idle')
          }
          // Connect events
          if (NGAP_HANDSHAKE_REGEX.test(raw)) {
            setGnbConnectionState('handshake')
          }
          if (GNB_READY_REGEX.test(raw)) {
            setGnbConnectionState('ready')
          }
          if (UE_GNB_CONNECTED_REGEX.test(raw)) {
            setUeConnectionState('connected')
          }
          if (RRC_CONNECTED_REGEX.test(raw)) {
            setRrcState('connected')
          }

          // ── Parse into log entries ────────────────────
          const lines = raw.split('\n').filter(l => l.trim())
          const newEntries = lines.map(line => {
            let level = 'INFO', tag = '[SYS]', cls = 'log-system'
            const lower = line.toLowerCase()
            if (lower.includes('error') || lower.includes('fail') || lower.includes('warn')) level = 'WARN'
            else if (line.includes('MDT')) level = 'MDT'

            const tagMatch = line.match(/\[([A-Z_]+)\]/)
            if (tagMatch) {
              tag = tagMatch[0]
              if (tag === '[NGAP]') cls = 'text-[#3db0ff]'
              else if (tag === '[NR_RRC]') cls = 'text-[#00e85c]'
              else if (tag === '[NAS]') cls = 'text-[#a78bfa]'
            }

            const now = new Date()
            const ts = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}.${now.getMilliseconds().toString().padStart(3,'0')}`

            let panel = 'gNB'
            if (data.process === 'ue' || data.process === 'nrUE') panel = 'nrUE'
            else if (data.process === 'gnb') panel = 'gNB'

            return { id: logCounter.current++, ts, level, tag, cls, msg: line, panel }
          })

          setLogs(prev => {
            const combined = [...prev, ...newEntries]

            // Per-tag retention: keep up to PER_TAG_LIMIT entries per tag
            // so rare tags (NGAP, NR_RRC, NAS) don't get evicted by bulk PHY/SYS logs
            if (combined.length > MAX_LOGS) {
              const PER_TAG_LIMIT = 300
              const buckets = {}
              // Walk newest-first so we keep the most recent entries per tag
              for (let i = combined.length - 1; i >= 0; i--) {
                const entry = combined[i]
                const t = entry.tag
                if (!buckets[t]) buckets[t] = []
                if (buckets[t].length < PER_TAG_LIMIT) {
                  buckets[t].push(entry)
                }
              }
              // Merge all buckets and sort by id to restore chronological order
              const retained = Object.values(buckets).flat()
              retained.sort((a, b) => a.id - b.id)
              return retained
            }

            return combined
          })
        } catch (e) {
          console.error('WS parse error', e)
        }
      }

      ws.onerror = () => console.warn('WS error – will reconnect')
      ws.onclose = () => {
        setTimeout(connect, 3000)
      }
    }

    connect()
    return () => { if (ws) ws.close() }
  }, [])

  return (
    <NetworkContext.Provider value={{ 
      logs, setLogs, rsrp, latency, throughput, 
      coreStatus, setCoreStatus,
      gnbStatus, setGnbStatus,
      gnb0Status, setGnb0Status,
      gnb1Status, setGnb1Status,
      ueStatus, setUeStatus,
      gnbConnectionState, ueConnectionState, rrcState
    }}>
      {children}
    </NetworkContext.Provider>
  )
}

export const useNetwork = () => useContext(NetworkContext)

