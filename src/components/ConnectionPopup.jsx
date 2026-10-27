import { useState } from 'react'
import { useNetwork } from '../context/NetworkContext'
import { CheckCircle, Wifi, Smartphone, XCircle, Radio, Activity, Signal, X } from 'lucide-react'

/* ─── Status config for each connection state ───────────── */
const GNB_STATE_CONFIG = {
  disconnected: {
    icon: XCircle,
    badge: 'OFFLINE',
    title: 'gNB Disconnected',
    accentColor: '#ef4444',
    bg: 'rgba(254,242,242,0.8)',
    borderColor: 'rgba(239,68,68,0.2)',
    badgeBg: 'rgba(239,68,68,0.08)',
    badgeBorder: 'rgba(239,68,68,0.15)',
    titleColor: '#991b1b',
  },
  handshake: {
    icon: CheckCircle,
    badge: 'NGAP',
    title: 'AMF ↔ gNB Handshake',
    accentColor: '#10b981',
    bg: 'rgba(236,253,245,0.8)',
    borderColor: 'rgba(16,185,129,0.2)',
    badgeBg: 'rgba(16,185,129,0.08)',
    badgeBorder: 'rgba(16,185,129,0.15)',
    titleColor: '#065f46',
  },
  ready: {
    icon: Wifi,
    badge: 'PHY',
    title: 'gNB Ready',
    accentColor: '#0094ff',
    bg: 'rgba(239,246,255,0.8)',
    borderColor: 'rgba(0,148,255,0.2)',
    badgeBg: 'rgba(0,148,255,0.08)',
    badgeBorder: 'rgba(0,148,255,0.15)',
    titleColor: '#1e40af',
  },
}

const UE_STATE_CONFIG = {
  disconnected: {
    icon: XCircle,
    badge: 'OFFLINE',
    title: 'UE Disconnected',
    accentColor: '#ef4444',
    bg: 'rgba(254,242,242,0.8)',
    borderColor: 'rgba(239,68,68,0.2)',
    badgeBg: 'rgba(239,68,68,0.08)',
    badgeBorder: 'rgba(239,68,68,0.15)',
    titleColor: '#991b1b',
  },
  connected: {
    icon: Smartphone,
    badge: 'RRC',
    title: 'UE Connected',
    accentColor: '#10b981',
    bg: 'rgba(236,253,245,0.8)',
    borderColor: 'rgba(16,185,129,0.2)',
    badgeBg: 'rgba(16,185,129,0.08)',
    badgeBorder: 'rgba(16,185,129,0.15)',
    titleColor: '#065f46',
  },
}

const RRC_STATE_CONFIG = {
  idle: {
    icon: XCircle,
    badge: 'IDLE',
    title: 'No RRC',
    accentColor: '#ef4444',
    bg: 'rgba(254,242,242,0.8)',
    borderColor: 'rgba(239,68,68,0.2)',
    badgeBg: 'rgba(239,68,68,0.08)',
    badgeBorder: 'rgba(239,68,68,0.15)',
    titleColor: '#991b1b',
  },
  connected: {
    icon: Signal,
    badge: 'ACTIVE',
    title: 'RRC Active',
    accentColor: '#10b981',
    bg: 'rgba(236,253,245,0.8)',
    borderColor: 'rgba(16,185,129,0.2)',
    badgeBg: 'rgba(16,185,129,0.08)',
    badgeBorder: 'rgba(16,185,129,0.15)',
    titleColor: '#065f46',
  },
}

/* ─── Compact status row ────────────────────────────────── */
function StatusRow({ config, label, labelIcon: LabelIcon, animationKey }) {
  const Icon = config.icon
  return (
    <div
      key={animationKey}
      className="relative flex items-center gap-2.5 px-3 py-2.5 rounded-lg border transition-all duration-500"
      style={{
        background: config.bg,
        borderColor: config.borderColor,
        animation: 'statusFadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <Icon className="w-4 h-4 shrink-0" style={{ color: config.accentColor }} />
      <div className="flex items-center gap-1.5 flex-1 min-w-0">
        <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 shrink-0">{label}</span>
        <span className="text-[10.5px] font-semibold truncate" style={{ color: config.titleColor }}>
          {config.title}
        </span>
      </div>
      <span
        className="text-[7px] font-bold uppercase tracking-[0.08em] px-1.5 py-0.5 rounded-full shrink-0"
        style={{
          color: config.accentColor,
          background: config.badgeBg,
          border: `1px solid ${config.badgeBorder}`,
        }}
      >
        {config.badge}
      </span>
    </div>
  )
}

/* ─── Connection Status Panel – overlay slide-in ────────── */
export default function ConnectionStatusPanel({ open, onClose }) {
  const { gnbConnectionState, ueConnectionState, rrcState } = useNetwork()

  const gnbConfig = GNB_STATE_CONFIG[gnbConnectionState] || GNB_STATE_CONFIG.disconnected
  const ueConfig = UE_STATE_CONFIG[ueConnectionState] || UE_STATE_CONFIG.disconnected
  const rrcConfig = RRC_STATE_CONFIG[rrcState] || RRC_STATE_CONFIG.idle

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/10 backdrop-blur-[2px] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        style={{ zIndex: 9998 }}
        onClick={onClose}
      />

      {/* Slide-in panel */}
      <div
        className={`fixed top-0 right-0 h-full w-[280px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl
                     border-l border-slate-200/80 dark:border-slate-800
                     shadow-[-8px_0_32px_rgba(0,0,0,0.08)] dark:shadow-[-8px_0_32px_rgba(0,0,0,0.3)]
                     transition-transform duration-300 ease-out
                     ${open ? 'translate-x-0' : 'translate-x-full'}`}
        style={{ zIndex: 9999 }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-slate-200/60 dark:border-slate-800">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{
              background: 'rgba(124,106,255,0.08)',
              border: '1px solid rgba(124,106,255,0.15)',
            }}
          >
            <Activity style={{ color: '#7c6aff', width: '14px', height: '14px' }} />
          </div>
          <div className="flex-1">
            <h2 className="text-[13px] tracking-tight font-semibold text-slate-800 dark:text-white">
              Connection Status
            </h2>
            <p className="text-[9px] text-slate-400 font-mono font-semibold mt-0.5">Live event tracking</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 shrink-0"
          >
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* Status rows */}
        <div className="p-4 space-y-2">
          <StatusRow config={gnbConfig} label="gNB" labelIcon={Radio} animationKey={`gnb-${gnbConnectionState}`} />
          <StatusRow config={ueConfig} label="UE" labelIcon={Smartphone} animationKey={`ue-${ueConnectionState}`} />
          <StatusRow config={rrcConfig} label="RRC" labelIcon={Signal} animationKey={`rrc-${rrcState}`} />
        </div>
      </div>
    </>
  )
}
