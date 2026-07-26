import { useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Menu, Cpu, Signal, Globe } from 'lucide-react'
import { useNetwork } from '../../context/NetworkContext'

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard',     subtitle: 'Live network map & metrics' },
  '/logs':      { title: 'Live Logs',     subtitle: 'Real-time log stream' },
  '/config':    { title: 'Configuration', subtitle: 'Network profile & parameters' },
  '/son':       { title: 'SON Module',    subtitle: 'Self-organizing network analytics' },
  '/mdt':       { title: 'MDT Module',    subtitle: 'Drive test telemetry' },
  '/settings':  { title: 'Settings',      subtitle: 'Application preferences' },
}

function LiveClock() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('en-US', { hour12: false }))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
      <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
      <span className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">{time} IST</span>
    </div>
  )
}

export default function Navbar({ onMenuToggle }) {
  const { pathname } = useLocation()
  const page = PAGE_TITLES[pathname] ?? { title: 'Hnnoix GUI', subtitle: '' }
  const { rsrp } = useNetwork()

  // Fetch gnb PID and UE IP from status endpoints
  const [gnbPid, setGnbPid] = useState('—')
  const [ueIp,   setUeIp]   = useState('—')

  useEffect(() => {
    const poll = async () => {
      try {
        const [rg, ru] = await Promise.all([
          fetch('/api/binary/gnb/status').then(r => r.json()),
          fetch('/api/binary/ue/status').then(r => r.json()),
        ])
        if (rg.success && rg.pid)  setGnbPid(String(rg.pid))
        if (ru.success && ru.ip)   setUeIp(ru.ip)
      } catch {}
    }
    poll()
    const id = setInterval(poll, 5000)
    return () => clearInterval(id)
  }, [])

  const stats = [
    { icon: Signal, label: 'RSRP',    value: rsrp !== null ? `${rsrp} dBm` : '— dBm' },
    { icon: Cpu,    label: 'gNB PID', value: gnbPid },
    { icon: Globe,  label: 'UE IPv4', value: ueIp },
  ]

  return (
    <header className="flex items-center h-14 px-5 z-20 shrink-0 gap-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      {/* Hamburger (mobile) */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Page title */}
      <div className="flex flex-col min-w-0">
        <h1 className="text-sm font-semibold text-slate-900 dark:text-white leading-none">
          {page.title}
        </h1>
        {page.subtitle && (
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-none mt-1 truncate">
            {page.subtitle}
          </p>
        )}
      </div>

      <div className="flex-1" />

      {/* Quick stats */}
      <div className="hidden md:flex items-center gap-2">
        {stats.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs"
          >
            <Icon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
            <span className="text-slate-500 dark:text-slate-400 font-medium">{label}</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{value}</span>
          </div>
        ))}
      </div>

      <div className="w-px h-4 hidden md:block bg-slate-200 dark:bg-slate-800" />

      {/* Live clock */}
      <div className="hidden sm:block">
        <LiveClock />
      </div>
    </header>
  )
}
