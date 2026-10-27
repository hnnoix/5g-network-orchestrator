import React from "react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Box,
  CheckCircle2,
  CircleDot,
  Clock3,
  Gauge,
  Network,
  Radio,
  Server,
  Smartphone,
  Square,
  Wifi,
  Zap,
  Play,
} from "lucide-react";

const StatusBadge = ({ status = "OFFLINE" }) => (
  <span
    className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
      status === "ONLINE"
        ? "bg-emerald-50 text-emerald-600"
        : "bg-red-50 text-red-500"
    }`}
  >
    <span
      className={`h-2 w-2 rounded-full ${
        status === "ONLINE" ? "bg-emerald-500" : "bg-red-400"
      }`}
    />
    {status}
  </span>
);

const MetricCard = ({
  icon: Icon,
  title,
  value,
  unit,
  description,
  type,
}) => {
  const iconStyles = {
    green: "bg-emerald-50 text-emerald-500",
    blue: "bg-blue-50 text-blue-500",
    purple: "bg-purple-50 text-purple-500",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${
            iconStyles[type]
          }`}
        >
          <Icon size={22} strokeWidth={2} />
        </div>

        <Activity size={17} className="text-slate-300" />
      </div>

      <div className="mt-4">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </span>

          {unit && (
            <span className="text-sm font-semibold text-slate-500">
              {unit}
            </span>
          )}
        </div>

        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>
    </div>
  );
};

const NetworkNode = ({
  type,
  title,
  subtitle,
  icon: Icon,
  color,
  port,
}) => {
  const styles = {
    orange: {
      icon: "bg-orange-50 text-orange-500 border-orange-100",
      button: "bg-orange-500 hover:bg-orange-600",
      outline: "border-orange-300 text-orange-500 hover:bg-orange-50",
      dot: "bg-orange-500",
    },
    blue: {
      icon: "bg-blue-50 text-blue-500 border-blue-100",
      button: "bg-blue-500 hover:bg-blue-600",
      outline: "border-blue-300 text-blue-500 hover:bg-blue-50",
      dot: "bg-blue-500",
    },
    purple: {
      icon: "bg-purple-50 text-purple-500 border-purple-100",
      button: "bg-purple-500 hover:bg-purple-600",
      outline: "border-purple-300 text-purple-500 hover:bg-purple-50",
      dot: "bg-purple-500",
    },
  };

  const s = styles[color];

  return (
    <div className="relative flex-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-xl border ${s.icon}`}
        >
          <Icon size={27} />
        </div>

        <StatusBadge />
      </div>

      <div className="mt-4">
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>

        <p className="mt-1 font-mono text-xs text-slate-500">{subtitle}</p>

        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
          <span className={`h-2 w-2 rounded-full ${s.dot}`} />
          {port}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold text-white transition ${s.button}`}
        >
          <Play size={14} />
          START
        </button>

        <button
          className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-semibold transition ${s.outline}`}
        >
          <Square size={13} />
          STOP
        </button>
      </div>
    </div>
  );
};

const HealthRow = ({ name, color, status }) => (
  <div className="flex items-center gap-4">
    <div className="flex w-32 items-center gap-3">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      <span className="text-sm font-medium text-slate-700">{name}</span>
    </div>

    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
      <div className="h-full w-0 rounded-full" />
    </div>

    <span className="w-16 text-right text-xs font-semibold text-red-500">
      {status}
    </span>
  </div>
);

const ComponentRow = ({ icon: Icon, title, subtitle, color }) => (
  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 transition hover:border-slate-300 hover:shadow-sm">
    <div className="flex items-center gap-3">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-lg ${color}`}
      >
        <Icon size={19} />
      </div>

      <div>
        <p className="text-sm font-semibold text-slate-800">{title}</p>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>
    </div>

    <div className="flex items-center gap-3">
      <span className="text-xs font-semibold text-red-500">OFFLINE</span>
      <ArrowUpRight size={16} className="text-slate-300" />
    </div>
  </div>
);

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* TOP BAR */}
      <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-8 backdrop-blur">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>

          <p className="text-sm text-slate-500">
            Live topology & network map
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 md:flex">
            <Gauge size={17} className="text-emerald-500" />

            <span className="text-xs font-medium text-slate-500">
              RSRP
            </span>

            <span className="text-sm font-bold text-emerald-600">
              -75 dBm
            </span>
          </div>

          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 md:flex">
            <Radio size={17} className="text-blue-500" />

            <span className="text-xs font-medium text-slate-500">
              GNB PID
            </span>

            <span className="text-sm font-bold">-</span>
          </div>

          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 lg:flex">
            <Wifi size={17} className="text-purple-500" />

            <span className="text-xs font-medium text-slate-500">
              UE IPV4
            </span>

            <span className="text-sm font-bold">-</span>
          </div>

          <button className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50">
            <Clock3 size={19} className="text-slate-600" />
          </button>

          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="font-mono text-xs font-semibold text-slate-600">
              15:31:52 IST
            </span>
          </div>
        </div>
      </header>

      {/* CONTENT */}
      <div className="mx-auto max-w-[1600px] space-y-5 p-6 lg:p-8">
        {/* WELCOME */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Network size={26} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Welcome back!
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Real-time monitoring and control of the 5G RF-SIM environment.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl bg-blue-50 px-5 py-3">
            <Wifi className="text-blue-600" size={22} />

            <div>
              <p className="text-sm font-bold text-blue-600">
                SYSTEM STANDBY
              </p>

              <p className="text-xs text-slate-500">
                Core · gNB · nrUE
              </p>
            </div>
          </div>
        </section>

        {/* TOPOLOGY */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500">
                <Network size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold tracking-wide text-slate-900">
                  5G NETWORK TOPOLOGY
                </h2>

                <p className="text-xs text-slate-500">
                  Loopback / RF-SIM Mode
                </p>
              </div>
            </div>

            <button className="flex items-center justify-center gap-2 rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50">
              <Network size={16} />
              View Topology
            </button>
          </div>

          <div className="flex flex-col items-stretch gap-4 xl:flex-row xl:items-center">
            <NetworkNode
              title="5G Core"
              subtitle="127.0.0.5 : 38412"
              port="N2 / NGAP"
              icon={Server}
              color="orange"
            />

            <div className="hidden h-px w-10 bg-orange-300 xl:block" />

            <NetworkNode
              title="gNB"
              subtitle="NR-ARFCN 641272"
              port="Uu / RF-SIM"
              icon={Radio}
              color="blue"
            />

            <div className="hidden h-px w-10 bg-blue-300 xl:block" />

            <NetworkNode
              title="nrUE"
              subtitle="IMSI 001010000000001"
              port="UE Simulator"
              icon={Smartphone}
              color="purple"
            />
          </div>
        </section>

        {/* METRICS */}
        <section className="grid gap-5 md:grid-cols-3">
          <MetricCard
            icon={Activity}
            title="Signal Quality / RSRP"
            value="—"
            description="Waiting for RF telemetry"
            type="green"
          />

          <MetricCard
            icon={BarChart3}
            title="Data Throughput"
            value="—"
            description="Waiting for traffic"
            type="blue"
          />

          <MetricCard
            icon={Clock3}
            title="Round-Trip Latency"
            value="—"
            description="Waiting for telemetry"
            type="purple"
          />
        </section>

        {/* LOWER SECTION */}
        <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          {/* NETWORK HEALTH */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-7 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Activity size={20} />
                <h2 className="text-lg font-bold">Network Health</h2>
              </div>

              <button className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                Live Status
              </button>
            </div>

            <div className="space-y-6">
              <HealthRow
                name="5G Core"
                color="bg-orange-500"
                status="OFFLINE"
              />

              <HealthRow
                name="gNB Radio"
                color="bg-blue-500"
                status="OFFLINE"
              />

              <HealthRow
                name="nrUE Simulator"
                color="bg-purple-500"
                status="OFFLINE"
              />
            </div>

            <div className="mt-7 flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-xs text-blue-700">
              <CheckCircle2 size={17} />

              <span>
                System components are currently offline. Start the services to
                begin monitoring.
              </span>
            </div>
          </div>

          {/* SYSTEM COMPONENTS */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <Box size={20} />
              <h2 className="text-lg font-bold">System Components</h2>
            </div>

            <div className="space-y-3">
              <ComponentRow
                icon={Server}
                title="5G Core"
                subtitle="N2 / NGAP Interface"
                color="bg-orange-50 text-orange-500"
              />

              <ComponentRow
                icon={Radio}
                title="gNB"
                subtitle="Uu / RF-SIM Interface"
                color="bg-blue-50 text-blue-500"
              />

              <ComponentRow
                icon={Smartphone}
                title="nrUE"
                subtitle="UE Simulator"
                color="bg-purple-50 text-purple-500"
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
