import { useState, useEffect, useRef, useCallback } from 'react'
import { useNetwork } from '../context/NetworkContext'
import { CheckCircle, X, Wifi, Smartphone, XCircle } from 'lucide-react'

const TOAST_CONFIGS = {
  gnb_handshake: {
    icon: CheckCircle,
    badge: 'NGAP',
    title: 'Handshake complete',
    subtitle: 'AMF and gNB handshake complete (NGSetupResponse received).',
    iconColor: 'text-emerald-500',
    borderColor: 'border-emerald-500/30',
  },
  gnb_ready: {
    icon: Wifi,
    badge: 'PHY',
    title: 'gNB Ready',
    subtitle: 'gNB is ready. You can now connect your UE.',
    iconColor: 'text-sky-500',
    borderColor: 'border-sky-500/30',
  },
  gnb_disconnected: {
    icon: XCircle,
    badge: 'GNB',
    title: 'gNB Disconnected',
    subtitle: 'gNB process has exited.',
    iconColor: 'text-amber-500',
    borderColor: 'border-amber-500/30',
  },
  ue_connected: {
    icon: Smartphone,
    badge: 'RRC',
    title: 'UE Connected',
    subtitle: 'Connection between UE and gNB is complete.',
    iconColor: 'text-indigo-500',
    borderColor: 'border-indigo-500/30',
  },
  ue_disconnected: {
    icon: XCircle,
    badge: 'UE',
    title: 'UE Disconnected',
    subtitle: 'UE process has exited.',
    iconColor: 'text-rose-500',
    borderColor: 'border-rose-500/30',
  },
}

function Toast({ toast, onDismiss }) {
  const [exiting, setExiting] = useState(false)

  const handleDismiss = useCallback(() => {
    setExiting(true)
    setTimeout(() => onDismiss(toast.id), 250)
  }, [onDismiss, toast.id])

  useEffect(() => {
    const timer = setTimeout(handleDismiss, 6000)
    return () => clearTimeout(timer)
  }, [handleDismiss])

  const Icon = toast.icon
  return (
    <div
      className={`
        flex items-start gap-3 p-4 rounded-lg w-80 max-w-[calc(100vw-2rem)]
        bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg cursor-default
        transition-all duration-200 ${toast.borderColor}
        ${exiting ? 'opacity-0 translate-y-[-8px]' : 'opacity-100 translate-y-0'}
      `}
    >
      <div className="shrink-0 mt-0.5">
        <Icon className={`w-5 h-5 ${toast.iconColor}`} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {toast.badge}
          </span>
        </div>
        <h4 className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">{toast.title}</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">{toast.subtitle}</p>
      </div>

      <button
        onClick={handleDismiss}
        className="shrink-0 p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

export default function ConnectionPopup() {
  const { gnbConnectionState, ueConnectionState } = useNetwork()
  const [toasts, setToasts] = useState([])
  const toastIdRef = useRef(0)

  const prevGnbRef = useRef(gnbConnectionState)
  const prevUeRef = useRef(ueConnectionState)
  const initializedRef = useRef(false)

  // Watch gnbConnectionState transitions
  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true
      prevGnbRef.current = gnbConnectionState
      prevUeRef.current = ueConnectionState
      return
    }

    const prevGnb = prevGnbRef.current
    prevGnbRef.current = gnbConnectionState

    if (prevGnb === gnbConnectionState) return

    let configKey = null
    if (gnbConnectionState === 'handshake') configKey = 'gnb_handshake'
    else if (gnbConnectionState === 'ready') configKey = 'gnb_ready'
    else if (gnbConnectionState === 'disconnected' && prevGnb !== 'disconnected') configKey = 'gnb_disconnected'

    if (configKey) {
      const config = TOAST_CONFIGS[configKey]
      setToasts(prev => [...prev, { ...config, id: ++toastIdRef.current }])
    }
  }, [gnbConnectionState])

  // Watch ueConnectionState transitions
  useEffect(() => {
    if (!initializedRef.current) return

    const prevUe = prevUeRef.current
    prevUeRef.current = ueConnectionState

    if (prevUe === ueConnectionState) return

    let configKey = null
    if (ueConnectionState === 'connected') configKey = 'ue_connected'
    else if (ueConnectionState === 'disconnected' && prevUe !== 'disconnected') configKey = 'ue_disconnected'

    if (configKey) {
      const config = TOAST_CONFIGS[configKey]
      setToasts(prev => [...prev, { ...config, id: ++toastIdRef.current }])
    }
  }, [ueConnectionState])

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  if (toasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast toast={toast} onDismiss={dismissToast} />
        </div>
      ))}
    </div>
  )
}
