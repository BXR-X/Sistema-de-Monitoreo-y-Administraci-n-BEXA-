import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Panel } from "@/components/Panel";
import { StatusDot } from "@/components/StatusDot";
import { formatUptime, useLiveAssets } from "@/lib/mockData";
import { Cpu, HardDrive, MemoryStick, Thermometer } from "lucide-react";

export const Route = createFileRoute("/servers")({
  head: () => ({
    meta: [
      { title: "Servidores · Sentinel Infra" },
      {
        name: "description",
        content: "Inventario de servidores, routers, switches y NAS con métricas en vivo.",
      },
    ],
  }),
  component: ServersPage,
});

function ServersPage() {
  const assets = useLiveAssets();
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Servidores & Nodos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {assets.length} activos · monitoreo cada 1.8s
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {assets.map((a) => (
          <div
            key={a.id}
            className="group rounded-xl border border-[var(--edge)]/70 bg-[var(--panel)]/40 p-5 ring-1 ring-white/[0.02] transition-colors hover:border-[var(--brand)]/40"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <StatusDot status={a.status} />
                  <h3 className="text-sm font-semibold">{a.hostname}</h3>
                </div>
                <p className="text-mono mt-1 text-[10px] uppercase tracking-widest text-muted-foreground">
                  {a.kind} · {a.model}
                </p>
              </div>
              <span className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {a.os}
              </span>
            </div>

            <div className="text-mono mt-3 text-[11px] text-muted-foreground">{a.ip}</div>

            <div className="mt-4 grid grid-cols-4 gap-3">
              <Metric icon={Cpu} label="CPU" value={`${Math.round(a.cpu)}%`} alarm={a.cpu > 80} />
              <Metric
                icon={MemoryStick}
                label="RAM"
                value={`${Math.round((a.ram / a.ramTotal) * 100)}%`}
                alarm={a.ram / a.ramTotal > 0.85}
              />
              <Metric
                icon={Thermometer}
                label="Temp"
                value={a.temp ? `${a.temp}°` : "—"}
                alarm={a.temp > 65}
              />
              <Metric icon={HardDrive} label="Up" value={formatUptime(a.uptimeDays)} />
            </div>

            <div className="mt-4 flex gap-2 border-t border-[var(--edge)]/70 pt-4">
              <button className="text-mono flex-1 rounded-md border border-[var(--edge)] py-1.5 text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:bg-[var(--edge)]/40 hover:text-foreground">
                Detalle
              </button>
              <button className="text-mono flex-1 rounded-md border border-[var(--brand)]/30 bg-[var(--brand)]/10 py-1.5 text-[10px] uppercase tracking-widest text-[var(--brand)] transition-colors hover:bg-[var(--brand)]/20">
                Restart
              </button>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  alarm,
}: {
  icon: typeof Cpu;
  label: string;
  value: string;
  alarm?: boolean;
}) {
  return (
    <div className="rounded-md border border-[var(--edge)]/60 bg-[var(--surface)]/40 px-2 py-2">
      <div className="flex items-center gap-1 text-muted-foreground">
        <Icon className="size-3" strokeWidth={1.5} />
        <span className="text-mono text-[9px] uppercase tracking-widest">{label}</span>
      </div>
      <div
        className="text-mono mt-1 text-sm font-semibold"
        style={{ color: alarm ? "var(--danger)" : undefined }}
      >
        {value}
      </div>
    </div>
  );
}
