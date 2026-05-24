import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { Panel } from "@/components/Panel";
import { KpiCard } from "@/components/KpiCard";
import { StatusDot } from "@/components/StatusDot";
import {
  formatUptime,
  initialAlerts,
  useLiveAssets,
  useLiveKpis,
  useTimeseries,
} from "@/lib/mockData";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard · Sentinel Infra" },
      {
        name: "description",
        content:
          "Vista general en tiempo real: CPU, RAM, red, almacenamiento, alertas y estado de toda la infraestructura.",
      },
    ],
  }),
  component: Dashboard,
});

function useHistory(value: number, len = 24) {
  const [hist, setHist] = useState<number[]>(() =>
    Array.from({ length: len }, () => value + (Math.random() - 0.5) * 10),
  );
  useEffect(() => {
    setHist((h) => [...h.slice(1), value]);
  }, [value]);
  return hist;
}

function Dashboard() {
  const kpis = useLiveKpis();
  const assets = useLiveAssets();
  const series = useTimeseries(28, 80, 35);

  const cpuHist = useHistory(kpis.cpu);
  const ramHist = useHistory(kpis.ram);
  const netHist = useHistory(kpis.netMbps);
  const stoHist = useHistory(kpis.storage);

  const overview = useMemo(() => {
    const online = assets.filter((a) => a.status === "online").length;
    const warn = assets.filter((a) => a.status === "warning").length;
    const off = assets.filter((a) => a.status === "offline").length;
    return { online, warn, off, total: assets.length };
  }, [assets]);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Status banner */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-xl border border-[var(--edge)]/70 bg-[var(--panel)]/30 px-6 py-4">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Activos monitoreados
            </div>
            <div className="text-mono mt-1 text-2xl font-semibold">{overview.total}</div>
          </div>
          <div className="h-10 w-px bg-[var(--edge)]" />
          <StatBadge label="Online" value={overview.online} color="var(--brand)" />
          <StatBadge label="Warning" value={overview.warn} color="var(--warn)" />
          <StatBadge label="Offline" value={overview.off} color="var(--danger)" />
          <div className="ml-auto text-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Último sync · {new Date().toLocaleTimeString("es-CR", { hour12: false })}
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="CPU Load" value={kpis.cpu} unit="%" data={cpuHist} />
          <KpiCard
            label="Memory"
            value={kpis.ram}
            unit="%"
            data={ramHist}
            alarm={kpis.ram > 80 ? "danger" : kpis.ram > 65 ? "warn" : undefined}
            footer={
              <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--edge)]">
                <div
                  className="h-full"
                  style={{
                    width: `${kpis.ram}%`,
                    background: kpis.ram > 80 ? "var(--danger)" : kpis.ram > 65 ? "var(--warn)" : "var(--brand)",
                  }}
                />
              </div>
            }
          />
          <KpiCard label="Network Out" value={kpis.netMbps} unit="Mbps" data={netHist} />
          <KpiCard
            label="Storage"
            value={kpis.storage}
            unit="%"
            data={stoHist}
            alarm={kpis.storage > 85 ? "danger" : "warn"}
            footer={
              <p className="text-mono text-[10px] font-medium" style={{ color: "var(--danger)" }}>
                Volumen casi lleno
              </p>
            }
          />
        </div>

        {/* Chart + Alerts */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Panel
            className="lg:col-span-8"
            title="Throughput en tiempo real"
            subtitle="Tráfico agregado por interfaces"
            right={
              <div className="flex gap-2">
                <span className="text-mono rounded bg-[var(--edge)] px-2 py-1 text-[10px]">24H</span>
                <span className="text-mono rounded border border-[var(--edge)] px-2 py-1 text-[10px] text-muted-foreground">
                  7D
                </span>
              </div>
            }
          >
            <div className="h-[260px] p-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--brand)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gOut" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.65 0.15 220)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="oklch(0.65 0.15 220)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--edge)" strokeDasharray="2 4" vertical={false} />
                  <XAxis
                    dataKey="t"
                    stroke="var(--muted-foreground)"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--muted-foreground)"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    width={28}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--panel)",
                      border: "1px solid var(--edge)",
                      borderRadius: 8,
                      fontSize: 11,
                    }}
                    labelStyle={{ color: "var(--muted-foreground)" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="ingress"
                    stroke="var(--brand)"
                    strokeWidth={1.8}
                    fill="url(#gIn)"
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="egress"
                    stroke="oklch(0.65 0.15 220)"
                    strokeWidth={1.5}
                    fill="url(#gOut)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-between border-t border-[var(--edge)]/70 px-6 py-3">
              <div className="flex gap-6">
                <Legend color="var(--brand)" label="INGRESS" />
                <Legend color="oklch(0.65 0.15 220)" label="EGRESS" />
              </div>
              <span className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Live · WebSocket
              </span>
            </div>
          </Panel>

          <Panel className="lg:col-span-4" title="Alertas activas">
            <div className="space-y-2 p-4">
              {initialAlerts.slice(0, 5).map((a) => {
                const tone =
                  a.severity === "critical"
                    ? "border-[var(--danger)]/30 bg-[var(--danger)]/5"
                    : a.severity === "warning"
                      ? "border-[var(--warn)]/30 bg-[var(--warn)]/5"
                      : "border-[var(--edge)] bg-[var(--panel)]/40";
                const dot =
                  a.severity === "critical"
                    ? "bg-[var(--danger)]"
                    : a.severity === "warning"
                      ? "bg-[var(--warn)]"
                      : "bg-muted-foreground";
                return (
                  <div
                    key={a.id}
                    className={`flex gap-3 rounded-lg border p-3 ${tone}`}
                  >
                    <span className={`mt-1 size-2 shrink-0 rounded-full ${dot} ${a.severity !== "info" ? "animate-pulse-dot" : ""}`} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium">{a.title}</p>
                      <p className="text-mono mt-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                        {a.time} · {a.severity}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>

        {/* Assets table + temperature chart */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Panel
            className="lg:col-span-8"
            title="Infraestructura activa"
            subtitle="Estado en vivo de todos los nodos"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    <th className="px-6 py-3 font-medium">Hostname</th>
                    <th className="px-6 py-3 font-medium">Estado</th>
                    <th className="px-6 py-3 font-medium">IP</th>
                    <th className="px-6 py-3 font-medium">CPU</th>
                    <th className="px-6 py-3 font-medium">RAM</th>
                    <th className="px-6 py-3 font-medium">Temp</th>
                    <th className="px-6 py-3 font-medium">Uptime</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--edge)]/70 text-sm">
                  {assets.slice(0, 7).map((a) => (
                    <tr key={a.id} className="transition-colors hover:bg-[var(--edge)]/30">
                      <td className="px-6 py-3">
                        <div className="font-medium">{a.hostname}</div>
                        <div className="text-[10px] text-muted-foreground">{a.model}</div>
                      </td>
                      <td className="px-6 py-3">
                        <StatusDot status={a.status} label />
                      </td>
                      <td className="text-mono px-6 py-3 text-xs text-muted-foreground">{a.ip}</td>
                      <td className="px-6 py-3">
                        <Bar value={a.cpu} />
                      </td>
                      <td className="text-mono px-6 py-3 text-xs">
                        {a.ram.toFixed(1)} / {a.ramTotal} GB
                      </td>
                      <td className="text-mono px-6 py-3 text-xs">
                        <span
                          style={{
                            color:
                              a.temp > 65 ? "var(--warn)" : a.temp > 75 ? "var(--danger)" : undefined,
                          }}
                        >
                          {a.temp ? `${a.temp}°C` : "—"}
                        </span>
                      </td>
                      <td className="text-mono px-6 py-3 text-xs text-muted-foreground">
                        {formatUptime(a.uptimeDays)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel className="lg:col-span-4" title="CPU últimas 24h" subtitle="Promedio de cluster">
            <div className="h-[260px] p-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cpuHist.map((v, i) => ({ i, v }))}>
                  <CartesianGrid stroke="var(--edge)" strokeDasharray="2 4" vertical={false} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--panel)",
                      border: "1px solid var(--edge)",
                      borderRadius: 8,
                      fontSize: 11,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="v"
                    stroke="var(--brand)"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="size-2 rounded-full" style={{ background: color }} />
      <span className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

function StatBadge({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className="size-2 rounded-full"
        style={{ background: color, boxShadow: `0 0 8px ${color}` }}
      />
      <div>
        <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          {label}
        </div>
        <div className="text-mono text-lg font-semibold">{value}</div>
      </div>
    </div>
  );
}

function Bar({ value }: { value: number }) {
  const color = value > 80 ? "var(--danger)" : value > 60 ? "var(--warn)" : "var(--brand)";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1 w-16 overflow-hidden rounded-full bg-[var(--edge)]">
        <div className="h-full" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="text-mono w-8 text-right text-xs text-muted-foreground">
        {Math.round(value)}%
      </span>
    </div>
  );
}
