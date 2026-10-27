import { useState, useEffect } from 'react'
import { Server, Radio, Smartphone, Zap, TrendingUp, Activity, Timer, Play, Square, ChevronLeft } from 'lucide-react'
import { useNetwork } from '../context/NetworkContext'
import ConnectionStatusPanel from '../components/ConnectionPopup'


const STATUS = {
online: {
label: 'ONLINE',
color: '#16a34a',
darkColor: '#22c55e',
bg: 'rgba(22,163,74,0.10)',
border: 'rgba(22,163,74,0.25)',
},

connecting: {
label: 'STARTING',
color: '#d97706',
darkColor: '#f59e0b',
bg: 'rgba(217,119,6,0.10)',
border: 'rgba(217,119,6,0.25)',
},

offline: {
label: 'READY',
color: '#64748b',
darkColor: '#94a3b8',
bg: 'rgba(100,116,139,0.08)',
border: 'rgba(100,116,139,0.20)',
},
// ─── Status colour palette ───────────────────────────────
// gnb / ue: 'offline' | 'connecting' | 'online'
// core:     'offline' | 'online'
const STATUS_COLOR = {
  online: { dot: 'bg-emerald-500 dark:bg-emerald-500', shadow: 'shadow-[0_0_12px_rgba(16,185,129,0.35)] dark:shadow-[0_0_10px_rgba(16,185,129,0.5)]', label: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', accent: '#10b981', glow: 'rgba(16,185,129,0.4)' },
  connecting: { dot: 'bg-amber-500 dark:bg-amber-500', shadow: 'shadow-[0_0_12px_rgba(245,158,11,0.35)] dark:shadow-[0_0_10px_rgba(245,158,11,0.5)]', label: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20', accent: '#f59e0b', glow: 'rgba(245,158,11,0.4)' },
  offline: { dot: 'bg-rose-500 dark:bg-rose-600', shadow: 'shadow-[0_0_12px_rgba(244,63,94,0.35)] dark:shadow-[0_0_10px_rgba(244,63,94,0.5)]', label: 'text-rose-500', bg: 'bg-rose-500/10', border: 'border-rose-500/20', accent: '#f43f5e', glow: 'rgba(244,63,94,0.4)' },
}

function getStatus(status) {
return STATUS[status] || STATUS.offline
}

/* =========================================================
STATUS BADGE
========================================================= */

function StatusBadge({ status, darkMode }) {
const s = getStatus(status)
const color = darkMode ? s.darkColor : s.color

return (
<div
className="inline-flex items-center gap-3 px-5 py-3 rounded-full text-sm font-bold tracking-wider"
style={{
color,
background: darkMode
? s.bg
: status === 'online'
? 'rgba(22,163,74,0.08)'
: status === 'connecting'
? 'rgba(217,119,6,0.08)'
: 'rgba(100,116,139,0.07)',


    border: `1px solid ${
      darkMode ? s.border : `${s.color}30`
    }`,
  }}
>
  <span className="relative flex w-3.5 h-3.5">
    {(status === 'online' || status === 'connecting') && (
      <span
        className="absolute inset-0 rounded-full animate-ping"
        style={{
          background: color,
          opacity: 0.35,
        }}
      />
    )}

    <span
      className="relative w-3.5 h-3.5 rounded-full"
      style={{
        background: color,
        boxShadow: `0 0 12px ${color}`,
      }}
    />
  </span>

  {s.label}
</div>


)
}

/* =========================================================
NETWORK NODE
CENTERED ICON + LIVE ONLINE STATE
========================================================= */

function NetworkNode({
icon: Icon,
title,
subtitle,
status,
accent,
nodeKey,
onAction,
darkMode,
}) {
const online = status === 'online'
const connecting = status === 'connecting'

const colors = {
title: darkMode ? '#f8fafc' : '#172033',
subtitle: darkMode ? '#94a3b8' : '#64748b',


card: darkMode
  ? 'linear-gradient(145deg, rgba(20,27,42,0.99), rgba(11,16,28,0.99))'
  : 'linear-gradient(145deg, #ffffff, #f8fafc)',

border: darkMode
  ? 'rgba(255,255,255,0.10)'
  : 'rgba(15,23,42,0.10)',

buttonSecondary: darkMode
  ? 'rgba(255,255,255,0.035)'
  : 'rgba(15,23,42,0.035)',


}

return ( <div className="w-full lg:flex-1 lg:min-w-0">
<div
className="relative rounded-[2rem] p-8 sm:p-10 lg:p-11 overflow-hidden transition-all duration-500 hover:-translate-y-2"
style={{
minHeight: '460px',


      background: colors.card,

      border: `1px solid ${
        online
          ? `${accent}80`
          : connecting
            ? `${accent}45`
            : colors.border
      }`,

      boxShadow: online
        ? `0 25px 70px ${accent}28, inset 0 1px 0 ${
            darkMode
              ? 'rgba(255,255,255,0.07)'
              : 'rgba(255,255,255,0.95)'
          }`
        : connecting
          ? `0 20px 55px ${accent}15`
          : darkMode
            ? '0 18px 48px rgba(0,0,0,0.22)'
            : '0 15px 40px rgba(15,23,42,0.08)',
    }}
  >
    {/* =================================================
        BACKGROUND GLOW
    ================================================= */}

    <div
      className="absolute -top-32 -right-32 w-80 h-80 rounded-full blur-3xl pointer-events-none"
      style={{
        background: `${accent}${online ? '25' : darkMode ? '18' : '0d'}`,
      }}
    />

    <div
      className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full blur-3xl pointer-events-none"
      style={{
        background: `${accent}${online ? '12' : darkMode ? '09' : '06'}`,
      }}
    />


   {/*=================================================
        CENTER ICON
    ================================================= */}

    <div className="relative flex justify-center mt-4">
      <div
        className="relative w-36 h-36 sm:w-40 sm:h-40 rounded-[2.5rem] flex items-center justify-center transition-all duration-500"
        style={{
          background: online
            ? `${accent}18`
            : `${accent}10`,

          border: `1px solid ${
            online
              ? `${accent}65`
              : `${accent}30`
          }`,

          boxShadow: online
            ? `0 0 0 10px ${accent}08, 0 0 55px ${accent}35, inset 0 0 35px ${accent}12`
            : `0 15px 35px ${accent}10`,
        }}
      >
        {online && (
          <span
            className="absolute inset-[-10px] rounded-[2.8rem] animate-pulse pointer-events-none"
            style={{
              border: `1px solid ${accent}30`,
            }}
          />
        )}

        <Icon
          className="w-20 h-20 sm:w-24 sm:h-24 transition-all duration-500"
          strokeWidth={1.5}
          style={{
            color: accent,
            filter: online
              ? `drop-shadow(0 0 14px ${accent})`
              : 'none',
          }}
        />
      </div>
    </div>

    {/* =================================================
        NODE INFORMATION
    ================================================= */}

    <div className="relative text-center mt-8">
      <h3
        className="text-[1.8rem] sm:text-[2rem] lg:text-[2.2rem] font-normal tracking-tight leading-tight"
        style={{
          color: colors.title,
        }}
      >
        {title}
      </h3>

      <p
        className="text-base sm:text-lg font-mono mt-3"
        style={{
          color: colors.subtitle,
        }}
      >
        {subtitle}
      </p>
    </div>

    {/* =================================================
        LIVE STATE
    ================================================= */}

    <div className="relative flex justify-center mt-5">
      <div
        className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full text-xs font-mono font-bold tracking-wider"
        style={{
          background: online
            ? `${accent}10`
            : connecting
              ? 'rgba(245,158,11,0.08)'
              : themeSafe(darkMode),

          border: `1px solid ${
            online
              ? `${accent}25`
              : connecting
                ? 'rgba(245,158,11,0.20)'
                : darkMode
                  ? 'rgba(255,255,255,0.06)'
                  : 'rgba(15,23,42,0.06)'
          }`,

          color: online
            ? accent
            : connecting
              ? darkMode
                ? '#f59e0b'
                : '#d97706'
              : darkMode
                ? '#94a3b8'
                : '#64748b',
        }}
      >
        <span
          className="w-2 h-2 rounded-full"
          style={{
            background: online
              ? accent
              : connecting
                ? '#f59e0b'
                : darkMode
                  ? '#64748b'
                  : '#94a3b8',

            boxShadow:
              online || connecting
                ? `0 0 8px ${
                    online ? accent : '#f59e0b'
                  }`
                : 'none',
          }}
        />

        {online
          ? 'NETWORK ACTIVE'
          : connecting
            ? 'INITIALIZING'
            : 'READY TO START'}
      </div>
    </div>

    {/* =================================================
        ACTION BUTTONS
    ================================================= */}

    <div className="relative mt-7 flex gap-4">
      <button
        onClick={() => onAction(nodeKey, 'start')}
        disabled={online || connecting}
        className="flex-1 flex items-center justify-center gap-3 px-5 py-4 rounded-2xl text-sm lg:text-base font-bold transition-all hover:brightness-110 hover:scale-[1.02] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
        style={{
          background: `${accent}14`,
          border: `1px solid ${accent}35`,
          color: accent,
        }}
      >
        <Play className="w-5 h-5" />
        START
      </button>

      <button
        onClick={() => onAction(nodeKey, 'stop')}
        disabled={!online && !connecting}
        className="flex-1 flex items-center justify-center gap-3 px-5 py-4 rounded-2xl text-sm lg:text-base font-bold transition-all hover:brightness-110 hover:scale-[1.02] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
        style={{
          background: colors.buttonSecondary,

          border: `1px solid ${
            darkMode
              ? 'rgba(255,255,255,0.09)'
              : 'rgba(15,23,42,0.09)'
          }`,

          color: darkMode
            ? '#94a3b8'
            : '#64748b',
        }}
      >
        <Square className="w-5 h-5" />
        STOP
      </button>
    </div>
  </div>
</div>


)
}

/* =========================================================
SMALL HELPER
========================================================= */

function themeSafe(darkMode) {
return darkMode
? 'rgba(255,255,255,0.025)'
: 'rgba(15,23,42,0.025)'
}

/* =========================================================
CONNECTION
========================================================= */

function Connection({ label, color, darkMode }) {
return ( <div className="hidden lg:flex flex-col items-center justify-center w-24 xl:w-32 shrink-0"> <div className="flex items-center w-full">
<div
className="h-px flex-1"
style={{
background: `linear-gradient(90deg, transparent, ${color}70)`,
}}
/>


    <div
      className="w-4 h-4 rounded-full shrink-0"
      style={{
        background: color,
        boxShadow: `0 0 18px ${color}`,
      }}
    />

    <div
      className="h-px flex-1"
      style={{
        background: `linear-gradient(90deg, ${color}70, transparent)`,
      }}
    />
  </div>

  <span
    className="mt-4 text-sm font-mono font-bold tracking-widest whitespace-nowrap"
    style={{
      color: darkMode
        ? `${color}aa`
        : `${color}cc`,
    }}
  >
    {label}
  </span>
</div>


)
}

/* =========================================================
DECISION BOX
========================================================= */

function DecisionBox({
icon: Icon,
title,
subtitle,
accent,
rows,
darkMode,
}) {
return (
<div
className="relative overflow-hidden rounded-2xl p-7 flex flex-col h-full transition-all duration-300 hover:-translate-y-1"
style={{
background: darkMode
? 'linear-gradient(145deg, rgba(20,27,42,0.98), rgba(11,16,28,0.98))'
: 'linear-gradient(145deg, #ffffff, #f8fafc)',


    border: `1px solid ${
      darkMode
        ? 'rgba(255,255,255,0.08)'
        : 'rgba(15,23,42,0.09)'
    }`,

    boxShadow: darkMode
      ? '0 14px 40px rgba(0,0,0,0.15)'
      : '0 10px 30px rgba(15,23,42,0.05)',
  }}
>
  <div className="flex items-center gap-4 mb-7">
    <div
      className="rounded-2xl flex items-center justify-center shrink-0"
      style={{
        width: '58px',
        height: '58px',
        background: `${accent}12`,
        border: `1px solid ${accent}25`,
      }}
    >
      <Icon
        className="w-7 h-7"
        style={{
          color: accent,
        }}
      />
    </div>

    <div className="min-w-0">
      <div
        className="text-lg font-bold leading-snug"
        style={{
          color: darkMode ? '#f8fafc' : '#172033',
        }}
      >
        {title}
      </div>

      {subtitle && (
        <div
          className="text-sm mt-1"
          style={{
            color: darkMode ? '#64748b' : '#94a3b8',
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  </div>

  <div className="space-y-3 flex-1">
    {rows.map((row) => (
      <div
        key={row.label}
        className="flex items-center justify-between gap-4 py-3.5 px-4 rounded-xl"
        style={{
          background: darkMode
            ? 'rgba(255,255,255,0.025)'
            : 'rgba(15,23,42,0.025)',

          border: `1px solid ${
            darkMode
              ? 'rgba(255,255,255,0.05)'
              : 'rgba(15,23,42,0.06)'
          }`,
        }}
      >
        <span
          className="text-sm font-semibold"
          style={{
            color: darkMode ? '#94a3b8' : '#64748b',
          }}
        >
          {row.label}
        </span>

        <span
          className="text-sm font-bold font-mono text-right"
          style={{
            color:
              row.color ||
              (darkMode
                ? '#e2e8f0'
                : '#334155'),
          }}
        >
          {row.value}
        </span>
      </div>
    ))}
  </div>

  <div
    className="absolute bottom-0 left-0 right-0 h-px"
    style={{
      background: `linear-gradient(90deg, transparent, ${accent}60, transparent)`,
    }}
  />
</div>


)
}

/* =========================================================
SYSTEM COMPONENTS
========================================================= */

function SystemStatus({
coreStatus,
gnbStatus,
ueStatus,
darkMode,
}) {
const systems = [
{
name: '6G Core (Developing)',
status: coreStatus,
color: '#fb923c',
},
{
name: 'Base Station',
status: gnbStatus,
color: '#0094ff',
},
{
name: 'UE',
status: ueStatus,
color: '#a78bfa',
},
]

return (
<div
className="rounded-2xl p-7"
style={{
background: darkMode
? 'linear-gradient(145deg, rgba(20,27,42,0.98), rgba(11,16,28,0.98))'
: 'linear-gradient(145deg, #ffffff, #f8fafc)',


    border: `1px solid ${
      darkMode
        ? 'rgba(255,255,255,0.08)'
        : 'rgba(15,23,42,0.09)'
    }`,

    boxShadow: darkMode
      ? '0 12px 35px rgba(0,0,0,0.12)'
      : '0 10px 30px rgba(15,23,42,0.05)',
  }}
>
  <div className="flex items-center gap-4 mb-7">
    <div
      className="w-12 h-12 rounded-xl flex items-center justify-center"
      style={{
        background: darkMode
          ? 'rgba(148,163,184,0.08)'
          : 'rgba(15,23,42,0.05)',
      }}
    >
      <Activity
        className="w-7 h-7"
        style={{
          color: darkMode
            ? '#94a3b8'
            : '#64748b',
        }}
      />
    </div>

    <span
      className="text-lg font-bold tracking-wider"
      style={{
        color: darkMode
          ? '#f8fafc'
          : '#172033',
      }}
    >
      SYSTEM COMPONENTS
    </span>
  </div>

  <div className="space-y-4">
    {systems.map((system) => {
      const systemStatus = getStatus(system.status)

      return (
        <div
          key={system.name}
          className="flex items-center justify-between p-5 rounded-xl"
          style={{
            background: darkMode
              ? 'rgba(255,255,255,0.025)'
              : 'rgba(15,23,42,0.025)',

            border: `1px solid ${
              darkMode
                ? 'rgba(255,255,255,0.05)'
                : 'rgba(15,23,42,0.06)'
            }`,
          }}
        >
          <div className="flex items-center gap-4">
            <div
              className="w-4 h-4 rounded-full"
              style={{
                background: darkMode
                  ? systemStatus.darkColor
                  : systemStatus.color,

                boxShadow:
                  system.status === 'online'
                    ? `0 0 12px ${system.color}`
                    : 'none',
              }}
            />

            <span
              className="text-base font-semibold"
              style={{
                color: darkMode
                  ? '#cbd5e1'
                  : '#475569',
              }}
            >
              {system.name}
            </span>
          </div>

          <span
            className="text-sm font-bold tracking-wider"
            style={{
              color: darkMode
                ? systemStatus.darkColor
                : systemStatus.color,
            }}
          >
            {systemStatus.label}
          </span>
        </div>
      )
    })}
  </div>
</div>


)
}

/* =========================================================
HEALTH ROW
========================================================= */

function HealthRow({
label,
status,
color,
darkMode,
}) {
const online = status === 'online'
const connecting = status === 'connecting'
const statusInfo = getStatus(status)

return ( <div> <div className="flex items-center justify-between mb-4"> <div className="flex items-center gap-4">
<span
className="w-4 h-4 rounded-full"
style={{
background: darkMode
? statusInfo.darkColor
: statusInfo.color,


          boxShadow: online
            ? `0 0 12px ${color}`
            : 'none',
        }}
      />

      <span
        className="text-base font-semibold"
        style={{
          color: darkMode
            ? '#cbd5e1'
            : '#475569',
        }}
      >
        {label}
      </span>
    </div>

    <span
      className="text-sm font-bold"
      style={{
        color: darkMode
          ? statusInfo.darkColor
          : statusInfo.color,
      }}
    >
      {statusInfo.label}
    </span>
  </div>

  <div
    className="h-3 rounded-full overflow-hidden"
    style={{
      background: darkMode
        ? 'rgba(255,255,255,0.06)'
        : 'rgba(15,23,42,0.07)',
    }}
  >
    <div
      className="h-full rounded-full transition-all duration-700"
      style={{
        width: online
          ? '100%'
          : connecting
            ? '55%'
            : '8%',

        background: color,

        opacity:
          online || connecting
            ? 0.8
            : 0.2,

        boxShadow: online
          ? `0 0 12px ${color}`
          : 'none',
      }}
    />
  </div>
</div>


)
}

/* =========================================================
MAIN DASHBOARD
========================================================= */

export default function DashboardPage() {
const {
rsrp,
coreStatus,
setCoreStatus,
gnbStatus,
setGnbStatus,
ueStatus,
setUeStatus,
} = useNetwork()

/* =======================================================
THEME
======================================================= */

const [darkMode, setDarkMode] = useState(() => {
const savedTheme =
localStorage.getItem('dashboard-theme')


if (savedTheme === 'light') {
  return false
}

if (savedTheme === 'dark') {
  return true
}

return true


})

useEffect(() => {
localStorage.setItem(
'dashboard-theme',
darkMode ? 'dark' : 'light'
)
}, [darkMode])

/* =======================================================
LIVE CLOCK
======================================================= */

const [now, setNow] = useState(() => new Date())

useEffect(() => {
const interval = setInterval(
() => setNow(new Date()),
1000
)


return () => clearInterval(interval)


}, [])

/* =======================================================
FETCH STATUS
======================================================= */

const fetchStatus = async () => {
try {
const [rg, ru] = await Promise.all([
fetch('/api/binary/gnb/status').then((r) => r.json()),
fetch('/api/binary/ue/status').then((r) => r.json()),
])


  if (rg.success) {
    const status =
      rg.status === 'running' ||
      rg.status === 'online'
        ? 'online'
        : rg.status === 'starting' ||
            rg.status === 'connecting' ||
            rg.status === 'loading'
          ? 'connecting'
          : 'offline'

    setGnbStatus(status)
  }

  if (ru.success) {
    const status =
      ru.status === 'running' ||
      ru.status === 'online'
        ? 'online'
        : ru.status === 'starting' ||
            ru.status === 'connecting' ||
            ru.status === 'loading'
          ? 'connecting'
          : 'offline'

    setUeStatus(status)
  }
} catch (error) {
  console.error(error)
}


}

useEffect(() => {
fetchStatus()
}, [])

/* =======================================================
ACTIONS
======================================================= */

const handleAction = async (node, action) => {
if (action === 'start') {
if (node === 'gnb') {
setGnbStatus('connecting')
}


  if (node === 'ue') {
    setUeStatus('connecting')
  }

  if (node === 'core') {
    setCoreStatus('connecting')
  }
}

if (action === 'stop') {
  if (node === 'core') {
    setCoreStatus('offline')
  }

  if (node === 'gnb') {
    setGnbStatus('offline')
  }

  if (node === 'ue') {
    setUeStatus('offline')
  }
}

try {
  const response = await fetch(
    `/api/binary/${node}/${action}`
  )

  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status}`
    )
  }

  if (node === 'core') {
    setCoreStatus(
      action === 'start'
        ? 'online'
        : 'offline'
    )
  }

  if (node === 'gnb') {
    setGnbStatus(
      action === 'start'
        ? 'online'
        : 'offline'
    )
  }

  if (node === 'ue') {
    setUeStatus(
      action === 'start'
        ? 'online'
        : 'offline'
    )
  }

  setTimeout(() => {
    fetchStatus()

const anyOnline =
coreStatus === 'online' ||
gnbStatus === 'online' ||
ueStatus === 'online'

const allOnline =
coreStatus === 'online' &&
gnbStatus === 'online' &&
ueStatus === 'online'

const rsrpQuality =
rsrp === null
? 'Waiting for RF telemetry'
: rsrp > -90
? 'Excellent signal'
: rsrp > -105
? 'Moderate signal'
: 'Weak signal'

const ueOnline = ueStatus === 'online'
const gnbOnline = gnbStatus === 'online'
const coreOnline = coreStatus === 'online'

const interfaceXActive =
coreOnline && gnbOnline

const interfaceYActive =
gnbOnline && ueOnline

/* =======================================================
THEME COLORS

const theme = darkMode
? {
page: '#070b13',
text: '#f8fafc',
heading: '#ffffff',
muted: '#64748b',
secondary: '#94a3b8',


    panel:
      'linear-gradient(145deg, rgba(17,24,39,0.98), rgba(9,14,24,0.98))',

    panelStrong:
      'linear-gradient(145deg, rgba(20,27,42,0.98), rgba(11,16,28,0.98))',

    border:
      'rgba(255,255,255,0.08)',

    subtleBorder:
      'rgba(255,255,255,0.05)',

    subtle:
      'rgba(255,255,255,0.025)',
  }
: {
    page: '#f4f7fb',
    text: '#172033',
    heading: '#0f172a',
    muted: '#64748b',
    secondary: '#475569',

    panel:
      'linear-gradient(145deg, #ffffff, #f8fafc)',

    panelStrong:
      'linear-gradient(145deg, #ffffff, #f8fafc)',

    border:
      'rgba(15,23,42,0.09)',

    subtleBorder:
      'rgba(15,23,42,0.06)',

    subtle:
      'rgba(15,23,42,0.025)',
  }


return (
<div
className="min-h-full transition-colors duration-300"
style={{
background: theme.page,
color: theme.text,
}}
> <div className="p-6 sm:p-8 lg:p-10 space-y-9 max-w-[1900px] mx-auto">


    {/* =================================================
        HEADER
    ================================================= */}

    <div className="flex flex-col md:flex-row md:items-center justify-between gap-7">
      <div>
        <div className="flex items-center gap-4">
          <div
            className="w-4 h-4 rounded-full"
            style={{
              background: anyOnline
                ? '#22c55e'
                : '#64748b',

              boxShadow: anyOnline
                ? '0 0 16px #22c55e'
                : 'none',
            }}
          />

          <span
            className="text-sm uppercase tracking-[0.2em] font-bold"
            style={{
              color: theme.muted,
            }}
          >
            6G (Developing) Network Operations
          </span>
        </div>

        <h1
          className="mt-4 text-5xl sm:text-6xl font-bold tracking-tight"
          style={{
            color: theme.heading,
          }}
        >
          Network Overview
        </h1>

        <p
          className="mt-3 text-lg"
          style={{
            color: theme.muted,
          }}
        >
          Real-time monitoring and control of the
          6G (Developing) RF-SIM environment
        </p>
      </div>

      <div className="flex items-center gap-4">

        {/* SYSTEM STATUS */}

        <div
          className="flex items-center gap-5 px-6 py-5 rounded-2xl"
          style={{
            background: allOnline
              ? darkMode
                ? 'rgba(34,197,94,0.07)'
                : 'rgba(22,163,74,0.07)'
              : theme.subtle,

            border: `1px solid ${
              allOnline
                ? 'rgba(34,197,94,0.20)'
                : theme.border
            }`,
          }}
        >
          <Wifi
            className="w-8 h-8"
            style={{
              color: allOnline
                ? '#22c55e'
                : theme.muted,
            }}
          />

          <div>
            <div
              className="text-base font-bold"
              style={{
                color: allOnline
                  ? '#22c55e'
                  : theme.secondary,
              }}
            >
              {allOnline
                ? 'SYSTEM OPERATIONAL'
                : anyOnline
                  ? 'SYSTEM PARTIALLY ACTIVE'
                  : 'SYSTEM STANDBY'}
            </div>

            <div
              className="text-sm mt-1"
              style={{
                color: theme.muted,
              }}
            >
              Core • Base Station • UE
            </div>
          </div>
        </div>

        {/* THEME BUTTON */}

        <button
          onClick={() =>
            setDarkMode(!darkMode)
          }
          title={
            darkMode
              ? 'Switch to light mode'
              : 'Switch to dark mode'
          }
          className="rounded-2xl flex items-center justify-center transition-all duration-200 hover:scale-105"
          style={{
            width: '64px',
            height: '64px',

            background:
              theme.panelStrong,

            border: `1px solid ${theme.border}`,

            color: darkMode
              ? '#fbbf24'
              : '#475569',

            boxShadow: darkMode
              ? '0 6px 22px rgba(0,0,0,0.15)'
              : '0 6px 22px rgba(15,23,42,0.06)',
          }}
        >
          {darkMode ? (
            <Sun className="w-8 h-8" />
          ) : (
            <Moon className="w-8 h-8" />
          )}
        </button>
      </div>
    </div>

    {/* =================================================
        NETWORK STATUS
    ================================================= */}

    <section
      className="rounded-2xl p-7 sm:p-8"
      style={{
        background: theme.panelStrong,
        border: `1px solid ${theme.border}`,

        boxShadow: darkMode
          ? '0 14px 40px rgba(0,0,0,0.15)'
          : '0 10px 30px rgba(15,23,42,0.05)',
      }}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-7">

        <div className="flex items-center gap-5">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{
              background: anyOnline
                ? 'rgba(34,197,94,0.10)'
                : 'rgba(100,116,139,0.08)',

              border: anyOnline
                ? '1px solid rgba(34,197,94,0.20)'
                : '1px solid rgba(100,116,139,0.15)',
            }}
          >
            <Activity
              className="w-8 h-8"
              style={{
                color: anyOnline
                  ? '#22c55e'
                  : theme.muted,
              }}
            />
          </div>

          <div>
            <div
              className="text-lg font-bold tracking-wider"
              style={{
                color: theme.heading,
              }}
            >
              NETWORK STATUS
            </div>

            <div
              className="text-sm mt-1"
              style={{
                color: theme.muted,
              }}
            >
              6G (Developing) system component status
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full lg:w-auto">

          {[
            {
              name: '6G Core (Developing)',
              status: coreStatus,
              color: '#fb923c',
            },

            {
              name: 'Base Station',
              status: gnbStatus,
              color: '#0094ff',
            },

            {
              name: 'UE',
              status: ueStatus,
              color: '#a78bfa',
            },
          ].map((item) => {
            const statusInfo =
              getStatus(item.status)

            return (
              <div
                key={item.name}
                className="flex items-center justify-between gap-6 px-5 py-4 rounded-xl min-w-[230px]"
                style={{
                  background: theme.subtle,
                  border: `1px solid ${theme.subtleBorder}`,
                }}
              >
                <div className="flex items-center gap-4">
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{
                      background: darkMode
                        ? statusInfo.darkColor
                        : statusInfo.color,

                      boxShadow:
                        item.status === 'online'
                          ? `0 0 12px ${item.color}`
                          : 'none',
                    }}
                  />

                  <span
                    className="text-base font-semibold"
                    style={{
                      color: theme.secondary,
                    }}
                  >
                    {item.name}
                  </span>
                </div>

                <span
                  className="text-sm font-bold"
                  style={{
                    color: darkMode
                      ? statusInfo.darkColor
                      : statusInfo.color,
                  }}
                >
                  {statusInfo.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>

    {/* =================================================
        NETWORK OVERVIEW / TOPOLOGY
    ================================================= */}

    <section
      className="relative overflow-hidden rounded-[2rem] p-8 sm:p-10 lg:p-12"
      style={{
        background: theme.panel,

        border: `1px solid ${theme.border}`,

        boxShadow: darkMode
          ? '0 28px 85px rgba(0,0,0,0.24)'
          : '0 22px 60px rgba(15,23,42,0.08)',
      }}
    >

      {/* BACKGROUND GRID */}

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: darkMode
            ? 0.28
            : 0.18,

          backgroundImage: `
            linear-gradient(
              ${
                darkMode
                  ? 'rgba(148,163,184,0.08)'
                  : 'rgba(15,23,42,0.05)'
              } 1px,
              transparent 1px
            ),

            linear-gradient(
              90deg,
              ${
                darkMode
                  ? 'rgba(148,163,184,0.08)'
                  : 'rgba(15,23,42,0.05)'
              } 1px,
              transparent 1px
            )
          `,

          backgroundSize: '32px 32px',
        }}
      />

      {/* SECTION HEADER */}

      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-7 mb-12">

        <div>
          <div className="flex items-center gap-5">

            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{
                background:
                  'rgba(16,185,129,0.10)',

                border:
                  '1px solid rgba(16,185,129,0.20)',

                boxShadow:
                  '0 8px 25px rgba(16,185,129,0.08)',
              }}
            >
              <Zap
                className="w-9 h-9"
                style={{
                  color: '#34d399',
                }}
              />
            </div>

            <div>
              <h2
                className="text-3xl sm:text-4xl font-bold"
                style={{
                  color: theme.heading,
                }}
              >
                Network Overview
              </h2>

              <p
                className="text-sm sm:text-base font-mono mt-2"
                style={{
                  color: theme.muted,
                }}
              >
                6G (Developing) NETWORK TOPOLOGY
              </p>
    // Polling removed: WebSockets now automatically stream status updates!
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
      // For core, since there is no status polling endpoint yet, we set it manually after successful fetch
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
      accentColor: '#00e85c',
      glowColor: 'rgba(0,232,92,0.15)',
      trend: rsrp !== null ? (rsrp > -90 ? '▲ Good' : rsrp > -105 ? '◆ Fair' : '▼ Poor') : 'N/A',
    },
    // {
    //   icon: TrendingUp,
    //   label: 'Data Throughput',
    //   value: throughput,
    //   unit: null,
    //   accentColor: '#0094ff',
    //   glowColor: 'rgba(0,148,255,0.15)',
    //   trend: throughput ? 'LIVE' : 'N/A',
    // },
    // {
    //   icon: Timer,
    //   label: 'Round-Trip Latency',
    //   value: latency,
    //   unit: 'ms',
    //   accentColor: '#7c6aff',
    //   glowColor: 'rgba(124,106,255,0.15)',
    //   trend: latency !== null ? (latency < 30 ? '▲ Low' : latency < 80 ? '◆ Mid' : '▼ High') : 'N/A',
    // },
  ]

  const [connPanelOpen, setConnPanelOpen] = useState(false)

  return (
    <div className="p-6 animate-fade-in">
      {/* ── Main content ── */}
      <div className="space-y-5">
        {/* ── Network Topology Card ─────────── */}
        <div
          className="rounded-xl p-6 relative overflow-hidden bg-white border border-slate-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:bg-slate-900 dark:border-slate-800 dark:shadow-xl transition-all duration-300"
        >
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 110%, rgba(124,106,255,0.07) 0%, transparent 70%)' }} />
          <div className="absolute inset-0 grid-bg-dense opacity-40 pointer-events-none" />

          {/* Header */}
          <div className="flex items-center gap-3 mb-7 relative z-10">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(0,232,92,0.1)', border: '1px solid rgba(0,232,92,0.22)', boxShadow: '0 0 16px rgba(0,232,92,0.15)' }}>
              <Zap style={{ color: 'var(--neon)', width: '18px', height: '18px' }} />
            </div>
            <div>
              <h2 className="text-[15px] tracking-tight font-semibold text-slate-900 dark:text-white transition-colors">
                Network Topology
              </h2>
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400 font-mono font-semibold transition-colors">Loopback / RF-SIM mode</p>
            </div>
            <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-colors">
              <span className="relative flex h-1.5 w-1.5">
                {anyOnline && <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-500"></span>}
                <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${anyOnline ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-slate-400'}`}></span>
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono transition-colors">
                {anyOnline ? 'System Active' : 'All Systems Offline'}
              </span>
            </div>
          </div>

          {/* Topology diagram – controls sit beneath each node */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-3 flex-wrap py-4 relative z-10">
            {/* Core */}
            <TopologyNode
              icon={Server}
              label="HNNOIX Core"
              subtitle="127.0.0.5:38412"
              status={coreStatus}
              accentColor="#fb923c"
              glowColor="rgba(251,146,60,0.12)"
              nodeKey="core"
              onAction={handleAction}
              showControls={true}
            />

            <div className="rotate-90 sm:rotate-0 my-2 sm:my-0"><FlowLink label="N2 / NGAP" color="#fb923c" /></div>

            {/* gNB */}
            <TopologyNode
              icon={Radio}
              label="HNNOIX gNB"
              subtitle="NR-SOFTMODEM"
              status={gnbStatus}
              accentColor="#0094ff"
              glowColor="rgba(0,148,255,0.12)"
              nodeKey="gnb"
              onAction={handleAction}
              showControls={true}
            />

            <div className="rotate-90 sm:rotate-0 my-2 sm:my-0"><FlowLink label="Uu / RF-SIM" color="#0094ff" /></div>

            {/* nrUE */}
            <TopologyNode
              icon={Smartphone}
              label="nrUE Handset"
              subtitle="IMSI 999700000000001"
              status={ueStatus}
              accentColor="#a78bfa"
              glowColor="rgba(167,139,250,0.12)"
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

      {/* ── Edge tab toggle for Connection Status ── */}
      <button
        onClick={() => setConnPanelOpen(true)}
        className="fixed right-0 top-1/2 -translate-y-1/2 flex items-center justify-center px-1.5 py-3
                   rounded-l-lg
                   bg-white/90 dark:bg-slate-900/90 backdrop-blur-md
                   border border-r-0 border-slate-200 dark:border-slate-800
                   shadow-[-2px_0_12px_rgba(0,0,0,0.06)] dark:shadow-xl
                   hover:shadow-[-4px_0_20px_rgba(124,106,255,0.15)] hover:border-violet-300 dark:hover:border-violet-700
                   transition-all duration-200 hover:px-2.5 group"
        style={{ zIndex: 50 }}
        title="Open Connection Status"
      >
        <Activity className="w-4 h-4 text-violet-500 group-hover:text-violet-600 transition-colors" />
      </button>

      {/* ── Connection Status overlay panel ── */}
      <ConnectionStatusPanel open={connPanelOpen} onClose={() => setConnPanelOpen(false)} />
    </div>
  </div>
</div>


)
}

