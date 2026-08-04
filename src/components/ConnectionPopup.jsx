import { useNetwork } from '../context/NetworkContext'
import { CheckCircle, Wifi, Smartphone, XCircle, Radio, Activity, Signal } from 'lucide-react'

/* ─── Status config for each connection state ───────────── */
const GNB_STATE_CONFIG = {
  disconnected: {
    icon: XCircle,
    badge: 'OFFLINE',
    title: 'gNB Disconnected',
    subtitle: 'The gNB process is not running. Start the gNB to establish the N2 interface.',
    accentColor: '#ef4444',
    bg: 'rgba(254,242,242,0.8)',
    borderColor: 'rgba(239,68,68,0.2)',
    iconBg: 'rgba(239,68,68,0.1)',
    iconBorder: 'rgba(239,68,68,0.2)',
    badgeBg: 'rgba(239,68,68,0.08)',
    badgeBorder: 'rgba(239,68,68,0.15)',
    titleColor: '#991b1b',
    subtitleColor: '#b91c1c',
  },
  handshake: {
    icon: CheckCircle,
    badge: 'NGAP',
    title: 'AMF ↔ gNB Handshake Complete',
    subtitle: 'NGAP setup response received. The N2 interface is established.',
    accentColor: '#10b981',
    bg: 'rgba(236,253,245,0.8)',
    borderColor: 'rgba(16,185,129,0.2)',
    iconBg: 'rgba(16,185,129,0.1)',
    iconBorder: 'rgba(16,185,129,0.2)',
    badgeBg: 'rgba(16,185,129,0.08)',
    badgeBorder: 'rgba(16,185,129,0.15)',
    titleColor: '#065f46',
    subtitleColor: '#047857',
  },
  ready: {
    icon: Wifi,
    badge: 'PHY',
    title: 'gNB Ready — Awaiting UE',
    subtitle: 'Physical layer initialized. The base station is now accepting connections.',
    accentColor: '#0094ff',
    bg: 'rgba(239,246,255,0.8)',
    borderColor: 'rgba(0,148,255,0.2)',
    iconBg: 'rgba(0,148,255,0.1)',
    iconBorder: 'rgba(0,148,255,0.2)',
    badgeBg: 'rgba(0,148,255,0.08)',
    badgeBorder: 'rgba(0,148,255,0.15)',
    titleColor: '#1e40af',
    subtitleColor: '#2563eb',
  },
}

const UE_STATE_CONFIG = {
  disconnected: {
    icon: XCircle,
    badge: 'OFFLINE',
    title: 'UE Disconnected',
    subtitle: 'The UE process is not running. Start the UE to connect to the base station.',
    accentColor: '#ef4444',
    bg: 'rgba(254,242,242,0.8)',
    borderColor: 'rgba(239,68,68,0.2)',
    iconBg: 'rgba(239,68,68,0.1)',
    iconBorder: 'rgba(239,68,68,0.2)',
    badgeBg: 'rgba(239,68,68,0.08)',
    badgeBorder: 'rgba(239,68,68,0.15)',
    titleColor: '#991b1b',
    subtitleColor: '#b91c1c',
  },
  connected: {
    icon: Smartphone,
    badge: 'RRC',
    title: 'UE Connected to gNB',
    subtitle: 'RRC Reconfiguration confirmed. The UE is attached to the base station.',
    accentColor: '#10b981',
    bg: 'rgba(236,253,245,0.8)',
    borderColor: 'rgba(16,185,129,0.2)',
    iconBg: 'rgba(16,185,129,0.1)',
    iconBorder: 'rgba(16,185,129,0.2)',
    badgeBg: 'rgba(16,185,129,0.08)',
    badgeBorder: 'rgba(16,185,129,0.15)',
    titleColor: '#065f46',
    subtitleColor: '#047857',
  },
}

const RRC_STATE_CONFIG = {
  idle: {
    icon: XCircle,
    badge: 'RRC IDLE',
    title: 'No RRC Connection',
    subtitle: 'UE is in idle state. No active radio resource control connection established.',
    accentColor: '#ef4444',
    bg: 'rgba(254,242,242,0.8)',
    borderColor: 'rgba(239,68,68,0.2)',
    iconBg: 'rgba(239,68,68,0.1)',
    iconBorder: 'rgba(239,68,68,0.2)',
    badgeBg: 'rgba(239,68,68,0.08)',
    badgeBorder: 'rgba(239,68,68,0.15)',
    titleColor: '#991b1b',
    subtitleColor: '#b91c1c',
  },
  connected: {
    icon: Signal,
    badge: 'RRC ACTIVE',
    title: 'RRC Active — UE Connected',
    subtitle: 'UE is in active state. Radio resource control connection is established.',
    accentColor: '#10b981',
    bg: 'rgba(236,253,245,0.8)',
    borderColor: 'rgba(16,185,129,0.2)',
    iconBg: 'rgba(16,185,129,0.1)',
    iconBorder: 'rgba(16,185,129,0.2)',
    badgeBg: 'rgba(16,185,129,0.08)',
    badgeBorder: 'rgba(16,185,129,0.15)',
    titleColor: '#065f46',
    subtitleColor: '#047857',
  },
}

/* ─── Individual status card ────────────────────────────── */
function StatusCard({ config, animationKey }) {
  const Icon = config.icon
  return (
    <div
      key={animationKey}
      className="relative flex items-start gap-3.5 px-4 py-3.5 rounded-xl border transition-all duration-500"
      style={{
        background: config.bg,
        borderColor: config.borderColor,
        boxShadow: `0 1px 4px ${config.borderColor}`,
        animation: 'statusFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px] rounded-t-xl"
        style={{ background: `linear-gradient(90deg, transparent, ${config.accentColor}66, transparent)` }}
      />

      {/* Icon */}
      <div
        className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center mt-0.5"
        style={{
          background: config.iconBg,
          border: `1px solid ${config.iconBorder}`,
        }}
      >
        <Icon className="w-[18px] h-[18px]" style={{ color: config.accentColor }} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="text-[8px] font-bold uppercase tracking-[0.12em] px-1.5 py-0.5 rounded-full"
            style={{
              color: config.accentColor,
              background: config.badgeBg,
              border: `1px solid ${config.badgeBorder}`,
            }}
          >
            {config.badge}
          </span>
        </div>
        <h4 className="text-[12.5px] font-semibold leading-snug" style={{ color: config.titleColor }}>{config.title}</h4>
        <p className="text-[10.5px] mt-0.5 leading-relaxed font-medium" style={{ color: config.subtitleColor, opacity: 0.75 }}>{config.subtitle}</p>
      </div>
    </div>
  )
}

/* ─── Connection Status Panel – permanent sidebar section ─ */
export default function ConnectionStatusPanel() {
  const { gnbConnectionState, ueConnectionState, rrcState } = useNetwork()

  const gnbConfig = GNB_STATE_CONFIG[gnbConnectionState] || GNB_STATE_CONFIG.disconnected
  const ueConfig = UE_STATE_CONFIG[ueConnectionState] || UE_STATE_CONFIG.disconnected
  const rrcConfig = RRC_STATE_CONFIG[rrcState] || RRC_STATE_CONFIG.idle

  return (
    <div className="rounded-xl p-5 relative overflow-hidden bg-white border border-slate-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:bg-slate-900 dark:border-slate-800 dark:shadow-xl transition-all duration-300 h-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5 relative z-10">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{
            background: 'rgba(124,106,255,0.08)',
            border: '1px solid rgba(124,106,255,0.15)',
          }}
        >
          <Activity style={{ color: '#7c6aff', width: '16px', height: '16px' }} />
        </div>
        <div>
          <h2 className="text-[14px] tracking-tight font-semibold text-slate-800 dark:text-white transition-colors">
            Connection Status
          </h2>
          <p className="text-[10.5px] text-slate-400 dark:text-slate-400 font-mono font-semibold transition-colors">
            Live event tracking
          </p>
        </div>
      </div>

      {/* Status cards */}
      <div className="space-y-3 relative z-10">
        {/* gNB status */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Radio className="w-3 h-3 text-slate-400" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">gNB</span>
          </div>
          <StatusCard config={gnbConfig} animationKey={`gnb-${gnbConnectionState}`} />
        </div>

        {/* UE status */}
        <div>
          <div className="flex items-center gap-1.5 mb-2 mt-4">
            <Smartphone className="w-3 h-3 text-slate-400" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">UE</span>
          </div>
          <StatusCard config={ueConfig} animationKey={`ue-${ueConnectionState}`} />
        </div>

        {/* RRC status */}
        <div>
          <div className="flex items-center gap-1.5 mb-2 mt-4">
            <Signal className="w-3 h-3 text-slate-400" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">RRC</span>
          </div>
          <StatusCard config={rrcConfig} animationKey={`rrc-${rrcState}`} />
        </div>
      </div>
    </div>
  )
}
