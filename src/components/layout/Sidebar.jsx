import { NavLink } from 'react-router-dom'
import { useNetwork } from '../../context/NetworkContext'
import {
  LayoutDashboard,
  ScrollText,
  Settings2,
  Settings,
  ChevronLeft,
  ChevronRight,
  Activity,
} from 'lucide-react'

const primaryNav = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    to: '/logs',
    label: 'Live Logs',
    icon: ScrollText,
  },
  {
    to: '/config',
    label: 'Configuration',
    icon: Settings2,
  },
]

const bottomNav = [
  {
    to: '/settings',
    label: 'Settings',
    icon: Settings,
  },
]

const STATUS_STYLES = {
  online:     { dot: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10' },
  connecting: { dot: 'bg-amber-500',   text: 'text-amber-600 dark:text-amber-400',   bg: 'bg-amber-500/10' },
  offline:    { dot: 'bg-rose-500',    text: 'text-rose-600 dark:text-rose-400',     bg: 'bg-rose-500/10' },
}

function StatusDot({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.offline
  return <span className={`h-2 w-2 rounded-full ${s.dot} shrink-0`} />
}

function NavSection({ items, collapsed, label }) {
  return (
    <div className="mb-2">
      {!collapsed && label && (
        <div className="px-4 py-1.5">
          <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
            {label}
          </p>
        </div>
      )}
      <ul className="space-y-1 px-2">
        {items.map(({ to, label: itemLabel, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-200/70 text-slate-900 dark:bg-slate-800 dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                }`
              }
              title={collapsed ? itemLabel : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span>{itemLabel}</span>}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
  const { coreStatus = 'offline', gnbStatus = 'offline', ueStatus = 'offline' } = useNetwork() || {}

  const networkStatus = [
    { id: 'core', label: 'Core',  status: coreStatus },
    { id: 'gnb',  label: 'gNB',   status: gnbStatus  },
    { id: 'ue',   label: 'nrUE',  status: ueStatus   },
  ]

  return (
    <aside
      className={`flex flex-col z-40 transition-all duration-200 shrink-0 fixed inset-y-0 left-0 lg:relative bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
      style={{ width: collapsed ? '64px' : '240px' }}
    >
      {/* ── LOGO AREA ───────────────────────────────── */}
      <div className="flex items-center h-14 px-4 border-b border-slate-200 dark:border-slate-800 shrink-0 justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <img src="/logo.jpeg" alt="Hnnoix Logo" className="w-8 h-8 object-contain shrink-0 rounded-md" />
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm tracking-tight text-slate-900 dark:text-white leading-none">
                HNNOIX
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-none mt-0.5">
                5G Core
              </span>
            </div>
          )}
        </div>

        {/* Collapse toggle (Desktop) */}
        <button
          onClick={onToggle}
          className="hidden lg:flex w-7 h-7 rounded-md items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* Close toggle (Mobile) */}
        <button
          onClick={onMobileClose}
          className="lg:hidden w-7 h-7 rounded-md flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* ── NAVIGATION ──────────────────────────────── */}
      <nav className="flex-1 py-3 overflow-y-auto">
        <NavSection items={primaryNav} collapsed={collapsed} label="Main" />
      </nav>

      {/* ── BOTTOM NAV ──────────────────────────────── */}
      <div className="pb-2">
        <NavSection items={bottomNav} collapsed={collapsed} />
      </div>

      {/* ── NETWORK STATUS PANEL ────────────────────── */}
      <div className="border-t border-slate-200 dark:border-slate-800 p-3 shrink-0">
        {!collapsed ? (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Activity className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">
                Network Status
              </span>
            </div>
            <div className="space-y-1">
              {networkStatus.map(({ label, status }) => {
                const s = STATUS_STYLES[status] ?? STATUS_STYLES.offline
                return (
                  <div
                    key={label}
                    className="flex items-center justify-between px-2 py-1 rounded bg-slate-50 dark:bg-slate-800/40 text-xs"
                  >
                    <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
                    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${s.bg} ${s.text}`}>
                      <StatusDot status={status} />
                      {status}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-1">
            {networkStatus.map(({ label, status }) => (
              <div key={label} title={`${label}: ${status}`}>
                <StatusDot status={status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  )
}
