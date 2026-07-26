import { useState } from 'react'
import { Settings, Monitor, Bell, Info, ChevronRight } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

function Toggle({ label, description, checked, onChange }) {
  return (
    <div
      className="flex items-center justify-between py-3 border-b border-slate-200 dark:border-slate-800/60 last:border-0 cursor-pointer"
      onClick={() => onChange(!checked)}
    >
      <div className="flex-1 min-w-0 pr-4">
        <div className="text-xs font-semibold text-slate-900 dark:text-white">{label}</div>
        {description && (
          <div className="text-xs text-slate-500 mt-0.5">{description}</div>
        )}
      </div>

      <button
        type="button"
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ${
          checked ? 'bg-slate-900 dark:bg-slate-100' : 'bg-slate-200 dark:bg-slate-800'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white dark:bg-slate-900 shadow transition duration-200 ease-in-out mt-0.5 ml-0.5 ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}

function SettingSection({ icon: Icon, title, children }) {
  return (
    <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div className="flex items-center gap-2.5 px-4 py-3 bg-slate-100 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
        <Icon className="w-4 h-4 text-slate-500" />
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{title}</span>
      </div>
      <div className="px-4 py-1">{children}</div>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-slate-200 dark:border-slate-800/60 last:border-0 text-xs">
      <span className="text-slate-500 font-mono">{label}</span>
      <span className="font-mono font-medium text-slate-800 dark:text-slate-200">{value}</span>
    </div>
  )
}

export default function SettingsPage() {
  const { darkMode, setDarkMode } = useTheme()
  const [notifications, setNotifications] = useState(true)

  return (
    <div className="p-6 space-y-4 max-w-xl mx-auto">
      {/* Page header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
          <Settings className="w-4 h-4 text-slate-600 dark:text-slate-400" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white leading-none">
            Settings
          </h2>
          <p className="text-xs text-slate-500 mt-1">Application preferences & theme</p>
        </div>
      </div>

      {/* Display Section */}
      <SettingSection icon={Monitor} title="Appearance">
        <Toggle 
          label="Dark Mode" 
          description="Switch between light and dark themes" 
          checked={darkMode}
          onChange={setDarkMode}
        />
        <Toggle 
          label="Animations" 
          description="Enable UI transitions" 
          checked={true}
          onChange={() => {}}
        />
      </SettingSection>

      {/* Notifications Section */}
      <SettingSection icon={Bell} title="Alerts & Notifications">
        <Toggle 
          label="System Alerts" 
          description="Notify on critical failures" 
          checked={notifications}
          onChange={setNotifications}
        />
      </SettingSection>

      {/* About Section */}
      <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-slate-100 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">About</span>
          </div>
          <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
            v0.1.0-alpha
          </span>
        </div>

        <div className="px-4 py-1">
          <InfoRow label="App Version"      value="0.1.0-alpha" />
          <InfoRow label="Framework"        value="React 18 + Vite 5" />
          <InfoRow label="Styling"          value="Tailwind CSS v3" />
          <InfoRow label="Backend Target"   value="FastAPI / Express" />
          <InfoRow label="5G Stack"         value="Hnnoix gNB + Core" />
          <InfoRow label="Mode"             value="LIVE" />
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            <span>View Documentation</span>
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  )
}
