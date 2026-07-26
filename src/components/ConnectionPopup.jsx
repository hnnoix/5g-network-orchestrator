import { useState, useEffect, useRef, useCallback } from 'react'
import { useNetwork } from '../context/NetworkContext'
import { CheckCircle, X, Wifi, Smartphone, XCircle } from 'lucide-react'

/* ─── Toast config for each state transition ────────────── */
const TOAST_CONFIGS = {
  // gNB connection events
  gnb_handshake: {
    icon: CheckCircle,
    badge: 'NGAP',
    title: 'Handshake between AMF and gNB is complete',
    subtitle: 'NGAP setup response received successfully. The N2 interface is now established.',
    accentColor: '#00e85c',
    bg: 'linear-gradient(135deg, rgba(5,7,12,0.97) 0%, rgba(0,50,25,0.95) 100%)',
    borderColor: 'rgba(0,232,92,0.2)',
    shadowColor: 'rgba(0,232,92,0.12)',
  },
  gnb_ready: {
    icon: Wifi,
    badge: 'PHY',
    title: 'gNB is ready. Connect your UE',
    subtitle: 'Physical layer initialized with OAI UE parameters. The base station is now accepting connections.',
    accentColor: '#0094ff',
    bg: 'linear-gradient(135deg, rgba(5,7,12,0.97) 0%, rgba(0,30,60,0.95) 100%)',
    borderColor: 'rgba(0,148,255,0.2)',
    shadowColor: 'rgba(0,148,255,0.12)',
  },
  gnb_disconnected: {
    icon: XCircle,
    badge: 'GNB',
    title: 'gNB Disconnected',
    subtitle: 'The gNB process has exited. Both gNB and UE connections are reset.',
    accentColor: '#f59e0b',
    bg: 'linear-gradient(135deg, rgba(5,7,12,0.97) 0%, rgba(60,40,5,0.95) 100%)',
    borderColor: 'rgba(245,158,11,0.2)',
    shadowColor: 'rgba(245,158,11,0.12)',
  },
  // UE connection events
  ue_connected: {
    icon: Smartphone,
    badge: 'RRC',
    title: 'Connection between UE and gNB is complete',
    subtitle: 'RRC Reconfiguration confirmed by DU. The UE is now attached to the base station.',
    accentColor: '#a78bfa',
    bg: 'linear-gradient(135deg, rgba(5,7,12,0.97) 0%, rgba(35,15,60,0.95) 100%)',
    borderColor: 'rgba(167,139,250,0.2)',
    shadowColor: 'rgba(167,139,250,0.12)',
  },
  ue_disconnected: {
    icon: XCircle,
    badge: 'UE',
    title: 'UE Disconnected',
    subtitle: 'The UE process has exited. You can restart the UE to reconnect.',
    accentColor: '#f43f5e',
    bg: 'linear-gradient(135deg, rgba(5,7,12,0.97) 0%, rgba(60,15,20,0.95) 100%)',
    borderColor: 'rgba(244,63,94,0.2)',
    shadowColor: 'rgba(244,63,94,0.12)',
  },
}

/* ─── Single toast notification ─────────────────────────── */
function Toast({ toast, onDismiss }) {
  const [exiting, setExiting] = useState(false)

  const handleDismiss = useCallback(() => {
    setExiting(true)
    setTimeout(() => onDismiss(toast.id), 350)
  }, [onDismiss, toast.id])

  useEffect(() => {
    const timer = setTimeout(handleDismiss, 8000)
    return () => clearTimeout(timer)
  }, [handleDismiss])

  const Icon = toast.icon
  return (
    <div
      className={`
        relative flex items-start gap-3.5 px-5 py-4 rounded-xl w-[380px] max-w-[calc(100vw-2rem)]
        border backdrop-blur-xl shadow-2xl cursor-default
        transition-all duration-350 ease-out
        ${exiting ? 'opacity-0 translate-x-[120%] scale-95' : 'opacity-100 translate-x-0 scale-100'}
      `}
      style={{
        background: toast.bg,
        borderColor: toast.borderColor,
        boxShadow: `0 8px 32px ${toast.shadowColor}, 0 0 0 1px ${toast.borderColor}`,
        animation: exiting ? 'none' : 'toastSlideIn 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px] rounded-t-xl"
        style={{ background: `linear-gradient(90deg, transparent, ${toast.accentColor}, transparent)` }}
      />

      {/* Progress bar */}
      <div
        className="absolute bottom-0 left-0 h-[2px] rounded-b-xl"
        style={{
          background: `linear-gradient(90deg, ${toast.accentColor}cc, ${toast.accentColor}44)`,
          animation: exiting ? 'none' : 'toastProgress 8s linear forwards',
        }}
      />

      {/* Icon */}
      <div
        className="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center mt-0.5"
        style={{
          background: `${toast.accentColor}18`,
          border: `1px solid ${toast.accentColor}33`,
          boxShadow: `0 0 20px ${toast.accentColor}15`,
        }}
      >
        <Icon className="w-5 h-5" style={{ color: toast.accentColor }} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="text-[9px] font-bold uppercase tracking-[0.12em] px-2 py-0.5 rounded-full"
            style={{
              color: toast.accentColor,
              background: `${toast.accentColor}15`,
              border: `1px solid ${toast.accentColor}25`,
            }}
          >
            {toast.badge}
          </span>
        </div>
        <h4 className="text-[13.5px] font-semibold text-white leading-snug">{toast.title}</h4>
        <p className="text-[11.5px] text-slate-400 mt-0.5 leading-relaxed font-medium">{toast.subtitle}</p>
      </div>

      {/* Close */}
      <button
        onClick={handleDismiss}
        className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 hover:bg-white/10 text-slate-500 hover:text-white"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

/* ─── Toast container – rendered in DashboardPage ───────── */
export default function ConnectionPopup() {
  const { gnbConnectionState, ueConnectionState } = useNetwork()
  const [toasts, setToasts] = useState([])
  const toastIdRef = useRef(0)

  // Track previous states to detect transitions only
  const prevGnbRef = useRef(gnbConnectionState)
  const prevUeRef = useRef(ueConnectionState)
  const initializedRef = useRef(false)

  // Watch gnbConnectionState transitions
  useEffect(() => {
    // Skip the initial render – don't popup for whatever state we mount with
    if (!initializedRef.current) {
      initializedRef.current = true
      prevGnbRef.current = gnbConnectionState
      prevUeRef.current = ueConnectionState
      return
    }

    const prevGnb = prevGnbRef.current
    prevGnbRef.current = gnbConnectionState

    if (prevGnb === gnbConnectionState) return // no change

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
    if (!initializedRef.current) return // already handled above

    const prevUe = prevUeRef.current
    prevUeRef.current = ueConnectionState

    if (prevUe === ueConnectionState) return // no change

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
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none">
      {toasts.map(toast => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast toast={toast} onDismiss={dismissToast} />
        </div>
      ))}
    </div>
  )
}
