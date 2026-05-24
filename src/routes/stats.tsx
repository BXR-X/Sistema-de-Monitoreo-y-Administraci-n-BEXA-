import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Panel } from "@/components/Panel";
import { useLiveAssets, useTimeseries } from "@/lib/mockData";
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export const Route = createFileRoute("/stats")({
  head: () => ({
    meta: [
      { title: "Estadísticas avanzadas · Sentinel Infra" },
      { name: "description", content: "SLA, uptime mensual, latencia y disponibilidad histórica de la infraestructura." },
    ],
  }),
  component: StatsPage,
});

const SLA_TARGET = 99.9;

function buildMonth(seed: number) {
  return Array.from({ length: 30 }, (_, i) => ({
    day: `${i + 1}`,
    uptime: Math.max(95, 100 - ((Math.sin(i * 0.7 + seed) + 1) * 0.8 + (i === 11 ? 4 : 0))),
    latency: Math.round(20 + Math.abs(Math.sin(i / 2 + seed)) * 25 + (i === 11 ? 80 : 0)),
    incidents: i === 11 ? 3 : i === 4 ? 1 : i === 22 ? 2 : 0,
  }));
}

function StatsPage() {
  const assets = useLiveAssets();
  const month = buildMonth(2);
  const traffic = useTimeseries(48, 180, 90);

  const monthlyUptime = month.reduce((s, d) => s + d.uptime, 0) / month.length;
  const totalIncidents = month.reduce((s, d) => s + d.incidents, 0);
  const offlineHours = ((100 - monthlyUptime) / 100) * 24 * 30;

  return (
    <AppShell>
      <div className="mb-6">
        <div className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Reporte · últimos 30 días
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Estadísticas avanzadas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Disponibilidad SLA · latencia promedio · incidentes históricos
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi
          label="SLA mensual"
          value={`${monthlyUptime.toFixed(3)}%`}
          target={`Meta ${SLA_TARGET}%`}
          ok={monthlyUptime >= SLA_TARGET}
        />
        <Kpi label="Tiempo offline" value={`${offlineHours.toFixed(1)}h`} target="30 días" />
        <Kpi label="Latencia p95" value="42ms" target="baseline 32ms" />
        <Kpi label="Incidentes" value={`${totalIncidents}`} target={`MTTR 24min`} />
      </div>

      <div className="mt-5 grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-8">
          <Panel title="Uptime diario" subtitle="Disponibilidad por día (%) · 30 días">
            <div className="h-72 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={month}>
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} stroke="rgba(255,255,255,0.1)" />
                  <YAxis domain={[90, 100]} tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} stroke="rgba(255,255,255,0.1)" />
                  <Tooltip
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                    contentStyle={{
                      background: "var(--panel)",
                      border: "1px solid var(--edge)",
                      borderRadius: 8,
                      fontSize: 11,
                    }}
                  />
                  <Bar dataKey="uptime" fill="rgb(16,185,129)" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <div className="col-span-12 lg:col-span-4">
          <Panel title="Disponibilidad por host" subtitle="SLA 30d">
            <div className="divide-y divide-[var(--edge)]/60">
              {assets.slice(0, 7).map((a, i) => {
                const sla = 99.999 - i * 0.15 - (a.status === "offline" ? 3 : a.status === "warning" ? 0.6 : 0);
                return (
                  <div key={a.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <div className="text-sm font-medium">{a.hostname}</div>
                      <div className="text-mono text-[10px] text-muted-foreground">{a.ip}</div>
                    </div>
                    <div className="text-right">
                      <div
                        className="text-mono text-sm font-semibold tabular-nums"
                        style={{ color: sla >= SLA_TARGET ? "var(--brand)" : "var(--warn)" }}
                      >
                        {sla.toFixed(3)}%
                      </div>
                      <div className="h-1 w-24 overflow-hidden rounded-full bg-[var(--edge)]">
                        <div
                          className="h-full"
                          style={{
                            width: `${Math.min(100, sla)}%`,
                            background: sla >= SLA_TARGET ? "var(--brand)" : "var(--warn)",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>

        <div className="col-span-12 lg:col-span-6">
          <Panel title="Latencia promedio" subtitle="ms · 30 días">
            <div className="h-60 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={month}>
                  <defs>
                    <linearGradient id="latArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgb(245,158,11)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="rgb(245,158,11)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} stroke="rgba(255,255,255,0.1)" />
                  <YAxis tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} stroke="rgba(255,255,255,0.1)" />
                  <Tooltip
                    contentStyle={{
                      background: "var(--panel)",
                      border: "1px solid var(--edge)",
                      borderRadius: 8,
                      fontSize: 11,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="latency"
                    stroke="rgb(245,158,11)"
                    strokeWidth={2}
                    fill="url(#latArea)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <div className="col-span-12 lg:col-span-6">
          <Panel title="Throughput agregado" subtitle="Mbps · ventana en vivo">
            <div className="h-60 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={traffic}>
                  <defs>
                    <linearGradient id="thrArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgb(16,185,129)" stopOpacity={0.55} />
                      <stop offset="100%" stopColor="rgb(16,185,129)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="t" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} stroke="rgba(255,255,255,0.1)" />
                  <YAxis tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} stroke="rgba(255,255,255,0.1)" />
                  <Tooltip
                    contentStyle={{
                      background: "var(--panel)",
                      border: "1px solid var(--edge)",
                      borderRadius: 8,
                      fontSize: 11,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="ingress"
                    stroke="rgb(16,185,129)"
                    strokeWidth={2}
                    fill="url(#thrArea)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}

function Kpi({
  label,
  value,
  target,
  ok = true,
}: {
  label: string;
  value: string;
  target: string;
  ok?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[var(--edge)] bg-[var(--panel)]/40 p-4">
      <div className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div
        className="mt-2 text-2xl font-semibold tabular-nums"
        style={{ color: ok ? "var(--foreground)" : "var(--warn)" }}
      >
        {value}
      </div>
      <div className="text-mono text-[10px] text-muted-foreground/70">{target}</div>
    </div>
  );
}
