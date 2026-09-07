import { useEffect, useState } from 'react'
import {
Server,
Radio,
Smartphone,
Activity,
TrendingUp,
Play,
Square,
Wifi,
Zap,
Circle,
ArrowRight,
Sun,
Moon,
CheckCircle2,
AlertCircle,
} from 'lucide-react'
import { useNetwork } from '../context/NetworkContext'

/* =========================================================
STATUS CONFIGURATION
========================================================= */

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
  }, 500)
} catch (error) {
  console.error(error)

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


}

/* =======================================================
DASHBOARD STATE
======================================================= */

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
======================================================= */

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
            </div>
          </div>
        </div>

        <div
          className="flex items-center gap-4 px-6 py-4 rounded-full"
          style={{
            background: theme.subtle,
            border: `1px solid ${theme.subtleBorder}`,
          }}
        >
          <Circle
            className="w-4 h-4"
            fill={
              anyOnline
                ? '#22c55e'
                : '#64748b'
            }
            style={{
              color: anyOnline
                ? '#22c55e'
                : '#64748b',
            }}
          />

          <span
            className="text-sm font-mono font-bold tracking-widest"
            style={{
              color: theme.muted,
            }}
          >
            {anyOnline
              ? 'LIVE'
              : 'STANDBY'}
          </span>
        </div>
      </div>

      {/* =================================================
          NETWORK NODES
      ================================================= */}

      <div className="relative flex flex-col lg:flex-row items-stretch lg:items-center justify-center gap-8 lg:gap-1">

        <NetworkNode
          icon={Server}
          title="6G Core (Developing)"
          subtitle="127.0.0.5 : 38412"
          status={coreStatus}
          accent="#fb923c"
          nodeKey="core"
          onAction={handleAction}
          darkMode={darkMode}
        />

        <Connection
          label="N2 / NGAP"
          color="#fb923c"
          darkMode={darkMode}
        />

        <NetworkNode
          icon={Radio}
          title="Base Station"
          subtitle="NR-ARFCN 641272"
          status={gnbStatus}
          accent="#0094ff"
          nodeKey="gnb"
          onAction={handleAction}
          darkMode={darkMode}
        />

        <Connection
          label="Uu / RF-SIM"
          color="#0094ff"
          darkMode={darkMode}
        />

        <NetworkNode
          icon={Smartphone}
          title="UE"
          subtitle="IMSI 001010000000001"
          status={ueStatus}
          accent="#a78bfa"
          nodeKey="ue"
          onAction={handleAction}
          darkMode={darkMode}
        />
      </div>

      {/* MOBILE CONNECTION LABELS */}

      <div className="lg:hidden flex flex-col items-center gap-3 mt-8 text-sm font-mono">

        <ArrowRight
          className="rotate-90 w-7 h-7"
          style={{
            color: '#fb923c',
          }}
        />

        <span
          style={{
            color: darkMode
              ? '#fb923c99'
              : '#ea580ccc',
          }}
        >
          N2 / NGAP
        </span>

        <ArrowRight
          className="rotate-90 w-7 h-7 mt-3"
          style={{
            color: '#0094ff',
          }}
        />

        <span
          style={{
            color: darkMode
              ? '#0094ff99'
              : '#0284c7cc',
          }}
        >
          Uu / RF-SIM
        </span>
      </div>
    </section>

    {/* =================================================
        PERFORMANCE
    ================================================= */}

    <div>

      <div className="flex items-center gap-4 mb-6">

        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center"
          style={{
            background:
              'rgba(0,148,255,0.10)',

            border:
              '1px solid rgba(0,148,255,0.18)',
          }}
        >
          <TrendingUp
            className="w-7 h-7"
            style={{
              color: '#0094ff',
            }}
          />
        </div>

        <div>
          <h2
            className="text-xl font-bold tracking-wider"
            style={{
              color: theme.heading,
            }}
          >
            PERFORMANCE
          </h2>

          <p
            className="text-sm mt-1"
            style={{
              color: theme.muted,
            }}
          >
            Live network performance metrics
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* SIGNAL QUALITY */}

        <DecisionBox
          icon={Activity}
          title="Signal Quality"
          subtitle="RSRP telemetry"
          accent="#00c853"
          darkMode={darkMode}
          rows={[
            {
              label: 'RSRP',
              value:
                rsrp !== null &&
                rsrp !== undefined
                  ? `${rsrp} dBm`
                  : '—',
            },

            {
              label: 'Quality',
              value: rsrpQuality,
            },

            {
              label: 'Link Status',
              value: getStatus(ueStatus).label,

              color: darkMode
                ? getStatus(ueStatus).darkColor
                : getStatus(ueStatus).color,
            },
          ]}
        />

        {/* UE MDT */}

        <DecisionBox
          icon={Smartphone}
          title="AI-Native UE MDT Board"
          subtitle="UE decision matrix"
          accent="#a78bfa"
          darkMode={darkMode}
          rows={[
            {
              label: 'Beams',
              value: ueOnline
                ? 'Beam sweep active'
                : 'Idle',
            },

            {
              label: 'Stability',
              value: ueOnline
                ? 'Stable'
                : 'Unresolved',
            },

            {
              label: 'Channel Characteristics',
              value: ueOnline
                ? 'LOS · Low fading'
                : 'No channel data',
            },

            {
              label: 'Dynamic Parameter',
              value: ueOnline
                ? 'Adaptive MCS · 16QAM'
                : '—',
            },
          ]}
        />

        {/* BASE STATION */}

        <DecisionBox
          icon={Server}
          title="AI-Native Base Station"
          subtitle="Data flow decision board"
          accent="#0094ff"
          darkMode={darkMode}
          rows={[
            {
              label: 'Interface X (N2/NGAP)',
              value: interfaceXActive
                ? 'Active'
                : 'Inactive',

              color: interfaceXActive
                ? darkMode
                  ? '#22c55e'
                  : '#16a34a'
                : undefined,
            },

            {
              label: 'Interface Y (Uu/RF-SIM)',
              value: interfaceYActive
                ? 'Active'
                : 'Inactive',

              color: interfaceYActive
                ? darkMode
                  ? '#22c55e'
                  : '#16a34a'
                : undefined,
            },

            {
              label: 'Time',
              value:
                now.toLocaleTimeString(),
            },

            {
              label: 'Coordinates',
              value:
                '28.6139° N, 77.2090° E',
            },
          ]}
        />
      </div>
    </div>

    {/* =================================================
        SYSTEM MONITORING
    ================================================= */}

    <div>

      <div className="flex items-center gap-4 mb-6">

        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center"
          style={{
            background:
              'rgba(16,185,129,0.10)',

            border:
              '1px solid rgba(16,185,129,0.18)',
          }}
        >
          <Activity
            className="w-7 h-7"
            style={{
              color: '#34d399',
            }}
          />
        </div>

        <div>
          <h2
            className="text-xl font-bold tracking-wider"
            style={{
              color: theme.heading,
            }}
          >
            SYSTEM MONITORING
          </h2>

          <p
            className="text-sm mt-1"
            style={{
              color: theme.muted,
            }}
          >
            Component health and operational status
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* NETWORK HEALTH */}

        <div
          className="rounded-2xl p-8"
          style={{
            background:
              theme.panelStrong,

            border:
              `1px solid ${theme.border}`,

            boxShadow: darkMode
              ? '0 12px 35px rgba(0,0,0,0.12)'
              : '0 10px 30px rgba(15,23,42,0.05)',
          }}
        >
          <div className="flex items-center justify-between mb-9">

            <div className="flex items-center gap-4">

              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{
                  background:
                    'rgba(16,185,129,0.10)',

                  border:
                    '1px solid rgba(16,185,129,0.18)',
                }}
              >
                <Activity
                  className="w-7 h-7"
                  style={{
                    color: '#34d399',
                  }}
                />
              </div>

              <span
                className="text-lg font-bold tracking-wider"
                style={{
                  color: theme.heading,
                }}
              >
                NETWORK HEALTH
              </span>
            </div>

            <span
              className="text-sm font-mono"
              style={{
                color: theme.muted,
              }}
            >
              LIVE STATUS
            </span>
          </div>

          <div className="space-y-8">

            <HealthRow
              label="6G Core (Developing)"
              status={coreStatus}
              color="#fb923c"
              darkMode={darkMode}
            />

            <HealthRow
              label="Base Station Radio"
              status={gnbStatus}
              color="#0094ff"
              darkMode={darkMode}
            />

            <HealthRow
              label="UE Simulator"
              status={ueStatus}
              color="#a78bfa"
              darkMode={darkMode}
            />

          </div>
        </div>

        {/* SYSTEM COMPONENTS */}

        <SystemStatus
          coreStatus={coreStatus}
          gnbStatus={gnbStatus}
          ueStatus={ueStatus}
          darkMode={darkMode}
        />
      </div>
    </div>

    {/* =================================================
        FOOTER
    ================================================= */}

    <div
      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 px-1 pt-3"
    >
      <div className="flex items-center gap-4">

        {allOnline ? (
          <CheckCircle2
            className="w-7 h-7"
            style={{
              color: '#22c55e',
            }}
          />
        ) : (
          <AlertCircle
            className="w-7 h-7"
            style={{
              color: theme.muted,
            }}
          />
        )}

        <span
          className="text-sm"
          style={{
            color: theme.muted,
          }}
        >
          {allOnline
            ? 'All network components are operational'
            : anyOnline
              ? 'Some network components are active'
              : 'Network is currently in standby'}
        </span>
      </div>

      <span
        className="text-sm font-mono"
        style={{
          color: theme.muted,
        }}
      >
        6G (Developing) • NETWORK OPERATIONS
      </span>
    </div>
  </div>
</div>


)
}
