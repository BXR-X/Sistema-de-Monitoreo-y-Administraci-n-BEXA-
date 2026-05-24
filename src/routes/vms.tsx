import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Panel } from "@/components/Panel";
import { StatusDot } from "@/components/StatusDot";
import { useLiveAssets } from "@/lib/mockData";
import { Power, RotateCw, Terminal } from "lucide-react";

export const Route = createFileRoute("/vms")({
  head: () => ({
    meta: [
      { title: "Máquinas virtuales · Sentinel Infra" },
      { name: "description", content: "VMs activas, consumo y acciones (start/stop/restart)." },
    ],
  }),
  component: VMsPage,
});

function VMsPage() {
  const vms = useLiveAssets().filter((a) => a.kind === "vm");
  return (
    <AppShell>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Máquinas virtuales</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Integración Proxmox VE · {vms.length} VMs gestionadas
          </p>
        </div>
        <button className="rounded-md bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-[var(--primary-foreground)]">
          + Nueva VM
        </button>
      </div>

      <Panel>
        <div className="divide-y divide-[var(--edge)]/70">
          {vms.map((vm) => (
            <div key={vm.id} className="flex items-center gap-6 px-6 py-4">
              <StatusDot status={vm.status} />
              <div className="min-w-[200px]">
                <div className="font-medium">{vm.hostname}</div>
                <div className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {vm.os}
                </div>
              </div>
              <div className="text-mono flex-1 text-xs text-muted-foreground">{vm.ip}</div>
              <MetricInline label="CPU" value={Math.round(vm.cpu)} max={100} unit="%" />
              <MetricInline label="RAM" value={Math.round((vm.ram / vm.ramTotal) * 100)} max={100} unit="%" />
              <div className="flex gap-1">
                <IconBtn icon={Terminal} title="Consola" />
                <IconBtn icon={RotateCw} title="Reiniciar" />
                <IconBtn icon={Power} title="Apagar" danger />
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </AppShell>
  );
}

function MetricInline({
  label,
  value,
  max,
  unit,
}: {
  label: string;
  value: number;
  max: number;
  unit: string;
}) {
  const pct = (value / max) * 100;
  const color = pct > 80 ? "var(--danger)" : pct > 60 ? "var(--warn)" : "var(--brand)";
  return (
    <div className="w-40">
      <div className="text-mono mb-1 flex justify-between text-[10px] uppercase tracking-widest text-muted-foreground">
        <span>{label}</span>
        <span>
          {value}
          {unit}
        </span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-[var(--edge)]">
        <div className="h-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function IconBtn({
  icon: Icon,
  title,
  danger,
}: {
  icon: typeof Power;
  title: string;
  danger?: boolean;
}) {
  return (
    <button
      title={title}
      className={`grid size-8 place-items-center rounded-md border border-[var(--edge)] transition-colors ${
        danger ? "text-[var(--danger)] hover:bg-[var(--danger)]/10" : "text-muted-foreground hover:bg-[var(--edge)]/50 hover:text-foreground"
      }`}
    >
      <Icon className="size-3.5" strokeWidth={1.5} />
    </button>
  );
}
