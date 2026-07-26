import { useState, useEffect } from 'react'
import { FileCode2, Save, RefreshCw, UserCheck, AlertTriangle, Check } from 'lucide-react'

const API_BASE = ''

function EditorPanel({ title, value, onChange }) {
  return (
    <div className="flex flex-col rounded-lg overflow-hidden h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
        <FileCode2 className="w-4 h-4 text-slate-500" />
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{title}</span>
      </div>
      <div className="flex-1 p-0 relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          className="w-full h-full p-3.5 bg-transparent text-slate-800 dark:text-slate-200 font-mono text-xs leading-relaxed resize-none focus:outline-none"
        />
      </div>
    </div>
  )
}

export default function ConfigPage() {
  const [configs, setConfigs] = useState({ ue: '', gnb: '', amf: '' })
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const fetchConfigs = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await fetch(`${API_BASE}/api/edit/all`)
      const data = await res.json()
      if (data.success) {
        setConfigs({ ue: data.ue || '', gnb: data.gnb || '', amf: data.amf || '' })
      } else {
        setErrorMsg(data.message || 'Failed to fetch configs.')
      }
    } catch (err) {
      setErrorMsg(err.message || 'Network error.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchConfigs()
  }, [])

  const handleApply = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/edit/all`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(configs)
      })
      const data = await res.json()
      if (data.success) {
        setSaved(true)
        setTimeout(() => setSaved(false), 2200)
      } else {
        alert('Failed to save: ' + (data.message || 'Unknown error') + '\n\nDetails: ' + (data.error || ''))
      }
    } catch (err) {
      alert('Error saving configs: ' + err.message)
    }
  }

  const handleReset = () => {
    fetchConfigs()
  }

  return (
    <div className="flex flex-col h-full relative">
      <div className="p-6 flex-1 flex flex-col gap-4 overflow-y-auto pb-24">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Network Configuration
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Directly modify configuration files for UE, gNB, and AMF.
            </p>
          </div>
        </div>

        {/* Warning banner */}
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <div className="text-amber-800 dark:text-amber-300">
            <span className="font-semibold">Advanced Editor Mode:</span> Syntax errors may prevent the network stack from starting.
          </div>
        </div>

        {/* 3-Column Editors */}
        <div className="flex-1 min-h-[380px]">
          {loading ? (
            <div className="w-full h-full flex flex-col items-center justify-center">
              <RefreshCw className="w-6 h-6 text-slate-400 animate-spin mb-2" />
              <p className="text-slate-500 font-mono text-xs">Fetching configs…</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
              <EditorPanel 
                title="ue.conf" 
                value={configs.ue} 
                onChange={(v) => setConfigs({ ...configs, ue: v })}
              />
              <EditorPanel 
                title="gnb.conf" 
                value={configs.gnb} 
                onChange={(v) => setConfigs({ ...configs, gnb: v })}
              />
              <EditorPanel 
                title="amf.yaml" 
                value={configs.amf} 
                onChange={(v) => setConfigs({ ...configs, amf: v })}
              />
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="absolute bottom-0 left-0 right-0 px-6 py-3 flex items-center justify-between bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reload
        </button>

        <div className="flex items-center gap-2">
          <button
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Set Subscriber
          </button>

          <button
            onClick={handleApply}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded text-xs font-medium transition-colors ${
              saved 
                ? 'bg-emerald-600 text-white' 
                : 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white'
            }`}
          >
            {saved ? <><Check className="w-3.5 h-3.5" /> Applied!</> : <><Save className="w-3.5 h-3.5" /> Save Configs</>}
          </button>
        </div>
      </div>
    </div>
  )
}
