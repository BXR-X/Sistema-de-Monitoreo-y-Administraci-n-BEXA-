import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useLiveAssets, useLiveKpis, useTimeseries, initialAlerts } from "@/lib/mockData";
import { StatusDot } from "@/components/StatusDot";
import { Maximize2, X } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

export const Route = createFileRoute("/noc")({
  head: () => ({
    meta: [
      { title: "NOC / TV Mode · Sentinel Infra" },
      { name: "description", content: "Modo pantalla completa para centros de monitoreo: KPIs, mapa y alertas rotando." },
    ],
  }),
  component: NocPage,
});

const SLIDES = ["overview", "fleet", "alerts"] as const;
type Slide = (typeof SLIDES)[number];

function NocPage() {
  const [slide, setSlide] = useState<Slide>("overview");
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setSlide((s) => SLIDES[(SLIDES.indexOf(s) + 1) % SLIDES.length]);
    }, 8000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--surface)] text-foreground">
      {/* TV header */}
      <div className="flex items-center justify-between border-b border-[var(--edge)]/70 px-8 py-4">
        <div className="flex items-center gap-3">
          <span className="size-2 animate-pulse-dot rounded-full bg-[var(--brand)] glow-brand" />
          <div className="text-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Sentinel Infra · NOC Display · CRC-SJO-DC1
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-mono text-2xl font-semibold tabular-nums">
            {now.toLocaleTimeString("es-CR", { hour12: false })}
          </div>
          <div className="flex gap-1.5">
            {SLIDES.map((s) => (
              <button
                key={s}
                onClick={() => setSlide(s)}
                className={`h-1 w-8 rounded-full transition-all ${
                  s === slide ? "bg-[var(--brand)]" : "bg-[var(--edge)]"
                }`}
              />
            ))}
          </div>
          <Link
            to="/"
            className="flex items-center gap-1.5 rounded-md border border-[var(--edge)] px-2 py-1 text-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:bg-[var(--panel)]"
          >
            <X className="size-3" /> Salir
          </Link>
        </div>
      </div>

      <div key={slide} className="animate-fade-in p-8">
        {slide === "overview" && <OverviewSlide />}
        {slide === "fleet" && <FleetSlide />}
        {slide === "alerts" && <AlertsSlide />}
      </div>

      <div className="fixed bottom-4 right-4 flex items-center gap-1.5 rounded-md border border-[var(--edge)] bg-[var(--panel)]/80 px-3 py-1.5 text-mono text-[10px] uppercase tracking-widest text-muted-foreground backdrop-blur-md">
        <Maximize2 className="size-3" /> F11 para fullscreen
      </div>
    </div>
  );
}

function OverviewSlide() {
  const kpis = useLiveKpis();
  const series = useTimeseries(40, 200, 80);
  const assets = useLiveAssets();
  const online = assets.filter((a) => a.status === "online").length;

  return (
    <div className="grid grid-cols-12 gap-6">
      <Big label="CPU Cluster" value={`${kpis.cpu.toFixed(1)}%`} accent="var(--brand)" />
      <Big label="RAM Cluster" value={`${kpis.ram.toFixed(1)}%`} accent="var(--brand)" />
      <Big label="Throughput" value={`${kpis.netMbps.toFixed(0)} Mbps`} accent="var(--brand)" />
      <Big label="Storage" value={`${kpis.storage.toFixed(1)}%`} accent="var(--warn)" />

      <div className="col-span-12 rounded-xl border border-[var(--edge)] bg-[var(--panel)]/40 p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="text-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Network throughput · live
          </div>
          <div className="text-mono text-[11px] text-[var(--brand)]">
            ◉ {online}/{assets.length} nodos operativos
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series}>
              <defs>
                <linearGradient id="bigArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgb(16,185,129)" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="rgb(16,185,129)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="ingress"
                stroke="rgb(16,185,129)"
                strokeWidth={2}
                fill="url(#bigArea)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function FleetSlide() {
  const assets = useLiveAssets();
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
      {assets.map((a) => (
        <div
          key={a.id}
          className="rounded-xl border border-[var(--edge)] bg-[var(--panel)]/40 p-5"
        >
          <div className="flex items-center justify-between">
            <div className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {a.kind}
            </div>
            <StatusDot status={a.status} />
          </div>
          <div className="mt-2 truncate text-lg font-semibold">{a.hostname}</div>
          <div className="text-mono text-[10px] text-muted-foreground">{a.ip}</div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <Metric label="CPU" value={`${a.cpu}%`} />
            <Metric label="RAM" value={`${Math.round((a.ram / a.ramTotal) * 100)}%`} />
            <Metric label="°C" value={a.temp ? `${a.temp}` : "—"} />
          </div>
        </div>
      ))}
    </div>
  );
}

function AlertsSlide() {
  return (
    <div className="space-y-3">
      <div className="text-mono text-[11px] uppercase tracking-widest text-[var(--warn)]">
        ⚠ Alertas activas · prioridad operativa
      </div>
      {initialAlerts.map((a) => (
        <div
          key={a.id}
          className="flex items-center justify-between rounded-xl border border-[var(--edge)] bg-[var(--panel)]/40 px-6 py-5"
        >
          <div className="flex items-center gap-4">
            <span
              className="size-3 rounded-full"
              style={{
                background:
                  a.severity === "critical"
                    ? "var(--danger)"
                    : a.severity === "warning"
                      ? "var(--warn)"
                      : "var(--brand)",
                boxShadow: `0 0 12px ${
                  a.severity === "critical"
                    ? "var(--danger)"
                    : a.severity === "warning"
                      ? "var(--warn)"
                      : "var(--brand)"
                }`,
              }}
            />
            <div>
              <div className="text-lg font-semibold">{a.title}</div>
              <div className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {a.source} · {a.time}
              </div>
            </div>
          </div>
          <div className="text-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            {a.severity}
          </div>
        </div>
      ))}
    </div>
  );
}

function Big({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="col-span-12 rounded-xl border border-[var(--edge)] bg-[var(--panel)]/40 p-6 md:col-span-6 xl:col-span-3">
      <div className="text-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div className="mt-3 text-5xl font-semibold tabular-nums" style={{ color: accent }}>
        {value}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-[var(--surface)]/60 py-1.5">
      <div className="text-mono text-[9px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div className="text-mono text-sm font-semibold tabular-nums">{value}</div>
    </div>
  );
}
