import { useState, useEffect } from 'react'
import { Server, Radio, Smartphone, Zap, TrendingUp, Activity, Timer, Play, Square } from 'lucide-react'
import { useNetwork } from '../context/NetworkContext'
import ConnectionPopup from '../components/ConnectionPopup'

// ─── Status palette ──────────────────────────────────
const STATUS_BADGE = {
  online:     { dot: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  connecting: { dot: 'bg-amber-500',   text: 'text-amber-700 dark:text-amber-400',   bg: 'bg-amber-500/10 border-amber-500/20' },
  offline:    { dot: 'bg-slate-400',   text: 'text-slate-600 dark:text-slate-400',   bg: 'bg-slate-500/10 border-slate-500/20' },
}

/* ─── Link connector ────────────────────────────────── */
function FlowLink({ label }) {
  return (
    <div className="flex flex-col items-center gap-1 shrink-0">
      <div className="w-12 sm:w-20 h-0.5 bg-slate-300 dark:bg-slate-700 rounded" />
      <span className="hidden sm:inline-block text-[10px] font-mono text-slate-500 uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
        {label}
      </span>
    </div>
  )
}

/* ─── Node card + inline controls ────────────────────── */
function TopologyNode({ icon: Icon, label, subtitle, status, nodeKey, onAction, showControls }) {
  const sb = STATUS_BADGE[status] ?? STATUS_BADGE.offline
  const alive = status === 'online'
  const connecting = status === 'connecting'

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-col items-center gap-3 p-5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 min-w-[140px] text-center">
        <div className="relative">
          <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
            <Icon className="w-6 h-6 text-slate-700 dark:text-slate-200" />
          </div>
          {alive && (
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
          )}
          {connecting && (
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-amber-500 border-2 border-white dark:border-slate-900 animate-pulse" />
          )}
        </div>

        <div>
          <div className="text-xs font-semibold text-slate-900 dark:text-white">
            {label}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 truncate max-w-[120px]">
            {subtitle}
          </div>
          <div className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] font-medium uppercase border ${sb.bg} ${sb.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${sb.dot}`} />
            {status}
          </div>
        </div>
      </div>

      {/* Inline controls */}
      {showControls && onAction && (
        <div className="flex gap-1">
          <button
            onClick={() => onAction(nodeKey, 'start')}
            disabled={status === 'online' || status === 'connecting'}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white disabled:opacity-40 transition-colors"
          >
            <Play className="w-3 h-3" /> Start
          </button>
          <button
            onClick={() => onAction(nodeKey, 'stop')}
            disabled={status === 'offline'}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <Square className="w-3 h-3" /> Stop
          </button>
        </div>
      )}
    </div>
  )
}

/* ─── KPI stat card ──────────────────────────────────── */
function KpiCard({ icon: Icon, label, value, unit, trend }) {
  const displayValue = value !== null ? String(value) : '—'
  return (
    <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between mb-3">
        <div className="w-8 h-8 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
          <Icon className="w-4 h-4 text-slate-700 dark:text-slate-300" />
        </div>
        <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800">
          <TrendingUp className="w-3 h-3" />
          {trend}
        </div>
      </div>

      <div className="flex items-baseline gap-1">
        <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
          {displayValue}
        </div>
        {unit && value !== null && (
          <span className="text-xs font-mono text-slate-500">{unit}</span>
        )}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">{label}</div>
    </div>
  )
}

function normaliseStatus(raw) {
  if (!raw) return 'offline'
  const s = String(raw).toLowerCase()
  if (s === 'running' || s === 'online') return 'online'
  if (s === 'starting' || s === 'connecting' || s === 'loading') return 'connecting'
  return 'offline'
}

export default function DashboardPage() {
  const { rsrp, latency, throughput, coreStatus, setCoreStatus, gnbStatus, setGnbStatus, ueStatus, setUeStatus } = useNetwork()

  const fetchStatus = async () => {
    try {
      const [rg, ru] = await Promise.all([
        fetch('/api/binary/gnb/status').then(r => r.json()),
        fetch('/api/binary/ue/status').then(r => r.json()),
      ])
      if (rg.success) setGnbStatus(normaliseStatus(rg.status))
      if (ru.success) setUeStatus(normaliseStatus(ru.status))
    } catch (e) { console.error(e) }
  }

  useEffect(() => {
    fetchStatus()
  }, [])

  const handleAction = async (node, action) => {
    if (action === 'start') {
      if (node === 'gnb') setGnbStatus('connecting')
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

  const anyOnline = gnbStatus === 'online' || ueStatus === 'online' || coreStatus === 'online'

  const kpis = [
    {
      icon: Activity,
      label: 'Signal Quality (RSRP)',
      value: rsrp,
      unit: 'dBm',
      trend: rsrp !== null ? (rsrp > -90 ? 'Good' : rsrp > -105 ? 'Fair' : 'Poor') : 'N/A',
    },
    {
      icon: TrendingUp,
      label: 'Data Throughput',
      value: throughput,
      unit: null,
      trend: throughput ? 'LIVE' : 'N/A',
    },
    {
      icon: Timer,
      label: 'Round-Trip Latency',
      value: latency,
      unit: 'ms',
      trend: latency !== null ? (latency < 30 ? 'Low' : latency < 80 ? 'Mid' : 'High') : 'N/A',
    },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* ── Connection Status Popups ──────── */}
      <ConnectionPopup />

      {/* ── Network Topology Card ─────────── */}
      <div className="rounded-lg p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
              <Zap className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Network Topology
              </h2>
              <p className="text-xs text-slate-500 font-mono">Loopback / RF-SIM mode</p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-xs font-mono">
            <span className={`w-2 h-2 rounded-full ${anyOnline ? 'bg-emerald-500' : 'bg-slate-400'}`} />
            <span className="text-slate-600 dark:text-slate-400">
              {anyOnline ? 'System Active' : 'Offline'}
            </span>
          </div>
        </div>

        {/* Topology diagram */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 py-2">
          {/* Core */}
          <TopologyNode
            icon={Server}
            label="Hnnoix Core"
            subtitle="127.0.0.5:38412"
            status={coreStatus}
            nodeKey="core"
            onAction={handleAction}
            showControls={true}
          />

          <div className="rotate-90 sm:rotate-0 my-1 sm:my-0">
            <FlowLink label="N2 / NGAP" />
          </div>

          {/* gNB */}
          <TopologyNode
            icon={Radio}
            label="Hnnoix gNB"
            subtitle="NR-ARFCN 641272"
            status={gnbStatus}
            nodeKey="gnb"
            onAction={handleAction}
            showControls={true}
          />

          <div className="rotate-90 sm:rotate-0 my-1 sm:my-0">
            <FlowLink label="Uu / RF-SIM" />
          </div>

          {/* nrUE */}
          <TopologyNode
            icon={Smartphone}
            label="nrUE Handset"
            subtitle="IMSI 001010000000001"
            status={ueStatus}
            nodeKey="ue"
            onAction={handleAction}
            showControls={true}
          />
        </div>
      </div>

      {/* ── KPI Cards ──────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {kpis.map(kpi => <KpiCard key={kpi.label} {...kpi} />)}
      </div>
    </div>
  )
}
