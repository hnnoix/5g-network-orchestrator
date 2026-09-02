import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ScrollText,
  Settings2,
  Radio,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Radar,
  BrainCircuit,
  Network,
} from 'lucide-react'

const primaryNav = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    description: 'Live topology map',
    color: 'text-neon-400',
    accent: '#00e85c',
    glow: 'rgba(0,232,92,0.25)',
  },
  {
    to: '/logs',
    label: 'Live Logs',
    icon: ScrollText,
    description: 'Real-time log stream',
    color: 'text-signal-400',
    accent: '#0094ff',
    glow: 'rgba(0,148,255,0.25)',
  },
  {
    to: '/config',
    label: 'Configuration',
    icon: Settings2,
    description: 'Network parameters',
    color: 'text-violet-400',
    accent: '#7c6aff',
    glow: 'rgba(124,106,255,0.25)',
  },
]

const moduleNav = [
  {
    href: 'http://localhost:5000',
    label: 'HNNOIX Radar',
    icon: Radar,
    description: 'Radar monitoring',
    color: 'text-cyan-400',
    accent: '#22d3ee',
    glow: 'rgba(34,211,238,0.25)',
  },
  {
    href: 'http://localhost:5001',
    label: 'UE AI Native Engine',
    icon: BrainCircuit,
    description: 'UE intelligence engine',
    color: 'text-pink-400',
    accent: '#f472b6',
    glow: 'rgba(244,114,182,0.25)',
  },
  {
    href: 'http://localhost:5002',
    label: 'RAN AI Native Engine',
    icon: Network,
    description: 'RAN intelligence engine',
    color: 'text-orange-400',
    accent: '#fb923c',
    glow: 'rgba(251,146,60,0.25)',
  },

  /*
  // Hidden for demo
  {
    to: '/son',
    label: 'SON',
    icon: Radio,
    description: 'Self-organizing network',
    color: 'text-purple-400',
    accent: '#c084fc',
    glow: 'rgba(192,132,252,0.25)',
  },
  {
    to: '/mdt',
    label: 'MDT',
    icon: BarChart3,
    description: 'Drive test minimization',
    color: 'text-amber-400',
    accent: '#f59e0b',
    glow: 'rgba(251,191,36,0.25)',
  },
  */
]

const bottomNav = [
  {
    to: '/settings',
    label: 'Settings',
    icon: Settings,
    description: 'App preferences',
    color: 'text-slate-400',
    accent: '#64748b',
    glow: 'rgba(148,163,184,0.15)',
  },
]

function NavSection({ items, collapsed, label }) {
  return (
    <div className="mb-3">
      {!collapsed && label && (
        <div className="px-6 pt-5 pb-3">
          <p className="text-[12px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400 font-bold">
            {label}
          </p>
        </div>
      )}

      {collapsed && label && <div className="h-5" />}

      <ul className="space-y-1.5 px-3">
        {items.map(
          ({
            to,
            href,
            label: itemLabel,
            icon: Icon,
            description,
            color,
            accent,
            glow,
          }) => {
            const key = to || href

            /*
             * External link
             */
            if (href) {
              return (
                <li key={key}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      sidebar-link
                      flex items-center
                      gap-4
                      px-4
                      py-3.5
                      rounded-xl
                      transition-all
                      duration-150
                      group
                      relative
                      hover:bg-slate-50
                      dark:hover:bg-slate-800/50
                    "
                    title={collapsed ? itemLabel : undefined}
                  >
                    <Icon
                      className="
                        shrink-0
                        transition-colors
                        duration-200
                        text-slate-500
                        dark:text-slate-400
                        group-hover:text-slate-900
                        dark:group-hover:text-white
                      "
                      style={{
                        width: '24px',
                        height: '24px',
                      }}
                    />

                    {!collapsed && (
                      <span
                        className="
                          text-[16px]
                          tracking-tight
                          font-semibold
                          transition-colors
                          duration-200
                          text-slate-500
                          dark:text-slate-400
                          group-hover:text-slate-900
                          dark:group-hover:text-white
                        "
                      >
                        {itemLabel}
                      </span>
                    )}

                    {/* Collapsed tooltip */}
                    {collapsed && (
                      <div
                        className="
                          tooltip-arrow
                          absolute
                          left-full
                          ml-4
                          px-4
                          py-3
                          rounded-lg
                          text-xs
                          whitespace-nowrap
                          opacity-0
                          group-hover:opacity-100
                          pointer-events-none
                          transition-all
                          duration-150
                          z-50
                          border
                          border-slate-200
                          dark:border-slate-800
                          bg-white
                          dark:bg-slate-900
                          shadow-xl
                        "
                      >
                        <div className="tracking-tight font-semibold text-slate-900 dark:text-white text-[14px]">
                          {itemLabel}
                        </div>

                        <div className="text-slate-500 dark:text-slate-400 text-[12px] mt-1">
                          {description}
                        </div>
                      </div>
                    )}
                  </a>
                </li>
              )
            }

            /*
             * Internal React Router route
             */
            return (
              <li key={key}>
                <NavLink
                  to={to}
                  end
                  data-accent={accent}
                  className={({ isActive }) =>
                    `
                      sidebar-link
                      flex items-center
                      gap-4
                      px-4
                      py-3.5
                      rounded-xl
                      transition-all
                      duration-150
                      group
                      relative
                      ${
                        isActive
                          ? 'bg-slate-100 dark:bg-slate-800'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }
                    `
                  }
                  title={collapsed ? itemLabel : undefined}
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`
                          shrink-0
                          transition-colors
                          duration-200
                          ${
                            isActive
                              ? color
                              : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'
                          }
                        `}
                        style={{
                          width: '24px',
                          height: '24px',
                        }}
                      />

                      {!collapsed && (
                        <span
                          className={`
                            text-[16px]
                            tracking-tight
                            font-semibold
                            transition-colors
                            duration-200
                            ${
                              isActive
                                ? 'text-slate-900 dark:text-white'
                                : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'
                            }
                          `}
                        >
                          {itemLabel}
                        </span>
                      )}

                      {/* Active indicator */}
                      {isActive && !collapsed && (
                        <span
                          className="
                            ml-auto
                            w-2
                            h-2
                            rounded-full
                            shrink-0
                          "
                          style={{
                            background: accent,
                            boxShadow: `0 0 10px 2px ${glow}`,
                          }}
                        />
                      )}

                      {/* Collapsed tooltip */}
                      {collapsed && (
                        <div
                          className="
                            tooltip-arrow
                            absolute
                            left-full
                            ml-4
                            px-4
                            py-3
                            rounded-lg
                            text-xs
                            whitespace-nowrap
                            opacity-0
                            group-hover:opacity-100
                            pointer-events-none
                            transition-all
                            duration-150
                            z-50
                            border
                            border-slate-200
                            dark:border-slate-800
                            bg-white
                            dark:bg-slate-900
                            shadow-xl
                          "
                        >
                          <div className="tracking-tight font-semibold text-slate-900 dark:text-white text-[14px]">
                            {itemLabel}
                          </div>

                          <div className="text-slate-500 dark:text-slate-400 text-[12px] mt-1">
                            {description}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            )
          }
        )}
      </ul>
    </div>
  )
}

/*
 * Premium SVG logo
 */
function SidebarLogo() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="sbLogoG1"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#00e85c" />
          <stop offset="100%" stopColor="#7c6aff" />
        </linearGradient>

        <linearGradient
          id="sbLogoG2"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#7c6aff" />
          <stop offset="100%" stopColor="#0094ff" />
        </linearGradient>
      </defs>

      <rect
        width="36"
        height="36"
        rx="10"
        fill="url(#sbLogoG1)"
        opacity="0.15"
      />

      <rect
        width="36"
        height="36"
        rx="10"
        stroke="url(#sbLogoG1)"
        strokeWidth="1"
        fill="none"
        opacity="0.4"
      />

      {/* Signal tower */}
      <line
        x1="18"
        y1="8"
        x2="18"
        y2="26"
        stroke="url(#sbLogoG1)"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <line
        x1="13"
        y1="22"
        x2="23"
        y2="22"
        stroke="url(#sbLogoG1)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Signal arcs */}
      <path
        d="M10 16 Q10 10 18 10 Q26 10 26 16"
        stroke="url(#sbLogoG2)"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />

      <path
        d="M6 20 Q6 8 18 8 Q30 8 30 20"
        stroke="url(#sbLogoG2)"
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
        opacity="0.5"
      />

      {/* Beacon */}
      <circle
        cx="18"
        cy="8"
        r="2.5"
        fill="url(#sbLogoG1)"
      />

      {/* Base */}
      <path
        d="M14 26 L12 30 L24 30 L22 26"
        stroke="url(#sbLogoG1)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )
}

export default function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose,
}) {
  return (
    <aside
      className={`
        flex
        flex-col
        z-40
        transition-all
        duration-300
        ease-in-out
        shrink-0
        fixed
        inset-y-0
        left-0
        lg:relative

        bg-white/70
        backdrop-blur-md
        border-r
        border-slate-200/80
        shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)]

        dark:bg-slate-900
        dark:border-slate-800
        dark:shadow-xl

        ${
          mobileOpen
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        }
      `}
      style={{
        width: collapsed ? '82px' : '320px',
      }}
    >
      {/* ─────────────────────────────────────────
          LOGO AREA
      ───────────────────────────────────────── */}
      <div
        className="
          flex
          items-center
          h-[78px]
          px-5
          border-b
          border-slate-200
          dark:border-slate-800
          shrink-0
        "
      >
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <img
            src="/logo.jpeg"
            alt="Hnnoix Logo"
            className="
              w-12
              h-12
              object-contain
              shrink-0
              drop-shadow-sm
            "
          />

          <div
            className={`
              flex
              flex-col
              min-w-0
              transition-opacity
              duration-300
              ${
                collapsed
                  ? 'opacity-0 lg:hidden'
                  : 'opacity-100'
              }
            `}
          >
            <span
              className="
                tracking-tight
                font-semibold
                text-[24px]
                dark:text-white
                text-slate-900
              "
            >
              HNNOIX
            </span>

            <span
              className="
                text-[11px]
                tracking-[0.03em]
                font-semibold
                text-slate-500
                dark:text-slate-400
                uppercase
                pl-1
              "
            >
              6G Development
            </span>
          </div>
        </div>

        {/* Desktop collapse button */}
        <button
          onClick={onToggle}
          className="
            hidden
            lg:flex
            flex-shrink-0
            w-9
            h-9
            rounded-lg
            items-center
            justify-center
            text-slate-500
            dark:text-slate-400
            hover:text-slate-900
            dark:hover:text-white
            hover:bg-slate-100
            dark:hover:bg-slate-800
            transition-all
            duration-150
          "
          title={
            collapsed
              ? 'Expand sidebar'
              : 'Collapse sidebar'
          }
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </button>

        {/* Mobile close button */}
        <button
          onClick={onMobileClose}
          className="
            lg:hidden
            flex-shrink-0
            w-9
            h-9
            rounded-lg
            flex
            items-center
            justify-center
            text-slate-500
            dark:text-slate-400
            hover:text-slate-900
            dark:hover:text-white
            hover:bg-slate-100
            dark:hover:bg-slate-800
            transition-all
            duration-150
          "
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      </div>

      {/* ─────────────────────────────────────────
          MAIN NAVIGATION
      ───────────────────────────────────────── */}
      <nav
        className="
          flex-1
          py-4
          overflow-y-auto
          overflow-x-hidden
        "
      >
        <NavSection
          items={primaryNav}
          collapsed={collapsed}
          label="Main"
        />

        {/* Divider */}
        {!collapsed && (
          <div
            className="mx-6 my-3"
            style={{
              height: 1,
              background:
                'linear-gradient(90deg, transparent, rgba(148,163,184,0.25), transparent)',
            }}
          />
        )}

        <NavSection
          items={moduleNav}
          collapsed={collapsed}
          label="Modules"
        />
      </nav>

      {/* ─────────────────────────────────────────
          SETTINGS
      ───────────────────────────────────────── */}
      <div className="px-3 pb-4">
        <NavSection
          items={bottomNav}
          collapsed={collapsed}
        />
      </div>
    </aside>
  )
}
