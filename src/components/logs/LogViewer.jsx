import { useEffect, useRef, useState, useCallback } from 'react'
import {
  Play, Pause, Trash2, Download, Filter,
  ChevronDown, Search, AlignJustify, Hash,
} from 'lucide-react'
import { useNetwork } from '../../context/NetworkContext'

// ─── Level badge styles ───────────────────────────────────
const LEVEL_STYLE = {
  INFO: 'text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-400',
  WARN: 'text-amber-700 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400',
  ERROR: 'text-rose-700 bg-rose-50 dark:bg-rose-900/30 dark:text-rose-400',
  MDT:  'text-purple-700 bg-purple-50 dark:bg-purple-900/30 dark:text-purple-400',
}

// ─── Tag filter config ────────────────────────────────────
const TAG_FILTERS = [
  { tag: 'ALL' },
  { tag: '[NGAP]' },
  { tag: '[NR_RRC]' },
  { tag: '[NAS]' },
  { tag: '[GTPU]' },
  { tag: '[MDT]' },
  { tag: '[TUN]' },
  { tag: '[GNB]' },
  { tag: '[SYS]' },
]

// ─── Single log line ─────────────────────────────────────
function LogLine({ entry, showIndex }) {
  const lvl = LEVEL_STYLE[entry.level] ?? LEVEL_STYLE.INFO
  return (
    <div className="flex items-start gap-2 px-3 py-1 font-mono text-xs hover:bg-slate-100 dark:hover:bg-slate-900/80 transition-colors group">
      {showIndex && (
        <span className="w-8 text-right text-slate-400 dark:text-slate-600 shrink-0 select-none tabular-nums text-[11px]">
          {entry.id}
        </span>
      )}

      {/* Timestamp */}
      <span className="text-slate-400 dark:text-slate-500 shrink-0 tabular-nums text-[11px]">{entry.ts}</span>

      {/* Level badge */}
      <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${lvl}`}>
        {entry.level}
      </span>

      {/* Tag */}
      <span className={`shrink-0 font-semibold text-[11px] ${entry.cls}`}>{entry.tag}</span>

      {/* Message */}
      <span className="text-slate-800 dark:text-slate-300 break-all text-xs">{entry.msg}</span>
    </div>
  )
}

// ─── Stats card ───────────────────────────────────────────
function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
      <div className="w-7 h-7 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
        <Icon className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
      </div>
      <div className="min-w-0">
        <div className="text-xs text-slate-500 font-medium">{label}</div>
        <div className="text-base font-bold font-mono text-slate-900 dark:text-white tabular-nums leading-none mt-0.5">{value}</div>
      </div>
    </div>
  )
}

export default function LogViewer() {
  const { logs, setLogs } = useNetwork()

  const handleScroll = useCallback((e, setAutoScrollState) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target
    setAutoScrollState(scrollHeight - scrollTop - clientHeight < 40)
  }, [])

  const stats = {
    total: logs.length,
    warn:  logs.filter(l => l.level === 'WARN').length,
    mdt:   logs.filter(l => l.level === 'MDT').length,
    sys:   logs.filter(l => l.level === 'SYS').length,
  }

  const gnbLogs = logs.filter(l => l.panel === 'gNB')
  const ueLogs  = logs.filter(l => l.panel === 'nrUE')

  return (
    <div className="flex flex-col h-full p-4 gap-3 bg-slate-50 dark:bg-slate-950">
      {/* ── Stats strip ──────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
        <StatCard label="Total Lines" value={stats.total} icon={AlignJustify} />
        <StatCard label="Warnings"    value={stats.warn}  icon={AlignJustify} />
        <StatCard label="MDT Events"  value={stats.mdt}   icon={AlignJustify} />
        <StatCard label="System"      value={stats.sys}   icon={AlignJustify} />
      </div>

      {/* ── Dual Pane Terminal Windows ───────────────────────────── */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
        <LogPane
          title="gNB Base Station Logs"
          baseLogs={gnbLogs}
          handleScroll={handleScroll}
          clearLogs={() => setLogs(prev => prev.filter(l => l.panel !== 'gNB'))}
        />
        <LogPane
          title="nrUE Handset Logs"
          baseLogs={ueLogs}
          handleScroll={handleScroll}
          clearLogs={() => setLogs(prev => prev.filter(l => l.panel !== 'nrUE'))}
        />
      </div>
    </div>
  )
}

function LogPane({ title, baseLogs, clearLogs, handleScroll }) {
  const [autoScroll, setAutoScroll] = useState(true)
  const [streaming, setStreaming]   = useState(true)
  const [frozenLogs, setFrozenLogs] = useState([])
  const [filterTag, setFilterTag]   = useState('ALL')
  const [search, setSearch]         = useState('')
  const [showIndex, setShowIndex]   = useState(true)

  const bottomRef = useRef(null)

  // Freeze logs when paused
  useEffect(() => {
    if (!streaming) setFrozenLogs(baseLogs)
  }, [streaming, baseLogs])

  const activeLogs = streaming ? baseLogs : frozenLogs

  // Apply filters
  const logs = activeLogs.filter(entry => {
    const tagMatch    = filterTag === 'ALL' || entry.tag === filterTag
    const searchMatch = search === '' ||
      entry.msg.toLowerCase().includes(search.toLowerCase()) ||
      entry.tag.toLowerCase().includes(search.toLowerCase())
    return tagMatch && searchMatch
  })

  // Per-tag counts
  const tagCounts = TAG_FILTERS.reduce((acc, { tag }) => {
    acc[tag] = tag === 'ALL' ? activeLogs.length : activeLogs.filter(l => l.tag === tag).length
    return acc
  }, {})

  const totalCount = activeLogs.length

  const downloadLogs = () => {
    const text = logs.map(l => `${l.ts} ${l.level.padEnd(4)} ${l.tag} ${l.msg}`).join('\n')
    const blob = new Blob([text], { type: 'text/plain' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `hnnoix_${title.replace(/\s+/g, '_').toLowerCase()}_${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  useEffect(() => {
    if (autoScroll && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [logs, autoScroll])

  return (
    <div className="flex-1 flex flex-col rounded-lg overflow-hidden min-h-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
      {/* ── Chrome bar ───────────────────────────────── */}
      <div className="flex items-center gap-2 px-3 py-2 shrink-0 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono font-medium text-slate-700 dark:text-slate-200">{title}</span>
          {streaming ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              LIVE
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-600 dark:text-amber-400 font-semibold">
              PAUSED
            </span>
          )}
        </div>

        <div className="flex-1" />

        {/* Search */}
        <div className="relative hidden xl:flex items-center shrink-0">
          <Search className="absolute left-2.5 w-3 h-3 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search logs…"
            className="pl-7 pr-3 py-1 rounded text-xs font-mono text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none w-32"
          />
        </div>

        {/* Line numbers toggle */}
        <button
          onClick={() => setShowIndex(v => !v)}
          title="Toggle line numbers"
          className={`p-1.5 rounded text-xs transition-colors ${
            showIndex ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white' : 'text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
          }`}
        >
          <Hash className="w-3.5 h-3.5" />
        </button>

        {/* Jump to bottom */}
        <button
          onClick={() => { setAutoScroll(true); bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }}
          title="Jump to bottom"
          className={`p-1.5 rounded text-xs transition-colors ${
            autoScroll ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300' : 'text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
          }`}
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>

        {/* Download */}
        <button
          onClick={downloadLogs}
          title="Download visible logs"
          className="p-1.5 rounded text-xs text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
        </button>

        {/* Clear */}
        <button
          onClick={clearLogs}
          title="Clear logs"
          className="p-1.5 rounded text-xs text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        {/* Pause / Resume */}
        <button
          onClick={() => setStreaming(v => !v)}
          title={streaming ? 'Pause stream' : 'Resume stream'}
          className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
            streaming
              ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600'
              : 'bg-emerald-600 text-white hover:bg-emerald-700'
          }`}
        >
          {streaming ? <><Pause className="w-3 h-3" /> Pause</> : <><Play className="w-3 h-3" /> Resume</>}
        </button>
      </div>

      {/* ── Tag filter bar ────────────────────────────── */}
      <div className="flex items-center gap-1.5 px-3 py-1.5 overflow-x-auto shrink-0 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <Filter className="w-3 h-3 text-slate-400 shrink-0 mr-1" />

        {TAG_FILTERS.map(({ tag }) => {
          const isActive = filterTag === tag
          const count = tagCounts[tag] ?? 0
          return (
            <button
              key={tag}
              onClick={() => setFilterTag(tag)}
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800'
              }`}
            >
              {tag.replace(/\[|\]/g, '')}
              {count > 0 && (
                <span className="text-[10px] opacity-70">({count})</span>
              )}
            </button>
          )
        })}

        <div className="ml-auto text-[11px] font-mono text-slate-400 shrink-0">
          {logs.length}/{totalCount}
        </div>
      </div>

      {/* ── Log output area ────────────────────────────── */}
      <div
        onScroll={e => handleScroll(e, setAutoScroll)}
        className="flex-1 overflow-y-auto overflow-x-auto relative bg-white dark:bg-slate-950 font-mono text-xs"
      >
        <div className="py-1 min-w-max w-full">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 gap-1 text-slate-400">
              <span className="text-xs font-mono">No logs match current filter.</span>
            </div>
          ) : (
            logs.map(entry => (
              <LogLine key={entry.id} entry={entry} showIndex={showIndex} />
            ))
          )}

          <div className="px-3 py-1 font-mono text-xs text-slate-400">
            {!streaming && <span className="text-amber-600 dark:text-amber-400">⏸ Stream paused</span>}
          </div>
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  )
}
