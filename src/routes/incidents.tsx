import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Panel } from "@/components/Panel";
import { useState } from "react";

export const Route = createFileRoute("/incidents")({
  head: () => ({
    meta: [
      { title: "Centro de incidentes · Sentinel Infra" },
      { name: "description", content: "Gestión de incidentes técnicos con prioridad, impacto y estado." },
    ],
  }),
  component: IncidentsPage,
});

type Status = "investigating" | "in_progress" | "monitoring" | "resolved";
type Impact = "low" | "medium" | "high" | "critical";

interface Incident {
  id: string;
  title: string;
  status: Status;
  impact: Impact;
  assignee: string;
  opened: string;
  affected: string[];
  timeline: { t: string; msg: string }[];
}

const INCIDENTS: Incident[] = [
  {
    id: "INC-203",
    title: "core-switch-02 fuera de línea",
    status: "investigating",
    impact: "high",
    assignee: "B. Cordero",
    opened: "02:41",
    affected: ["VLAN 10", "VLAN 20", "WiFi piso 2"],
    timeline: [
      { t: "02:41", msg: "ICMP timeout detectado por monitor primario." },
      { t: "02:43", msg: "Alerta crítica disparada · pager rotado a B. Cordero." },
      { t: "02:48", msg: "Verificando puerto uplink en core-router-01." },
    ],
  },
  {
    id: "INC-202",
    title: "vm-ubuntu-backup: saturación de RAM",
    status: "in_progress",
    impact: "medium",
    assignee: "J. Delgado",
    opened: "02:18",
    affected: ["backup-nas-01", "ZFS pool"],
    timeline: [
      { t: "02:18", msg: "RAM al 92% por 5 min consecutivos." },
      { t: "02:25", msg: "Snapshot diario reagendado a 04:00." },
      { t: "02:32", msg: "Aplicando límite cgroup · pendiente reinicio." },
    ],
  },
  {
    id: "INC-201",
    title: "Latencia BGP elevada · uplink secundario",
    status: "monitoring",
    impact: "low",
    assignee: "A. Mora",
    opened: "01:55",
    affected: ["edge-vpn-gw"],
    timeline: [
      { t: "01:55", msg: "p95 latencia 148ms (baseline 32ms)." },
      { t: "02:10", msg: "Ruta failover a uplink primario ejecutada." },
      { t: "02:30", msg: "Latencia normalizada · observando 30 min." },
    ],
  },
  {
    id: "INC-198",
    title: "Disco /var lleno en proxmox-node-a",
    status: "resolved",
    impact: "critical",
    assignee: "B. Cordero",
    opened: "00:12",
    affected: ["proxmox-node-a"],
    timeline: [
      { t: "00:12", msg: "Alerta crítica · 97% de uso." },
      { t: "00:34", msg: "Rotación de logs aplicada · 18GB liberados." },
      { t: "00:48", msg: "Incidente cerrado · postmortem programado." },
    ],
  },
];

function IncidentsPage() {
  const [selected, setSelected] = useState<Incident>(INCIDENTS[0]);

  return (
    <AppShell>
      <div className="mb-6">
        <div className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Incident management · v3
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Centro de incidentes</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Triage activo · {INCIDENTS.filter((i) => i.status !== "resolved").length} abiertos · MTTR 24min
        </p>
      </div>

      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-5">
          <Panel title="Incidentes" subtitle={`${INCIDENTS.length} totales · ordenados por impacto`}>
            <div className="divide-y divide-[var(--edge)]/60">
              {INCIDENTS.map((inc) => (
                <button
                  key={inc.id}
                  onClick={() => setSelected(inc)}
                  className={`w-full px-5 py-4 text-left transition-colors ${
                    selected.id === inc.id
                      ? "bg-[var(--brand)]/[0.05] ring-1 ring-inset ring-[var(--brand)]/30"
                      : "hover:bg-[var(--panel)]/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <ImpactPill impact={inc.impact} />
                      <span className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        {inc.id}
                      </span>
                    </div>
                    <StatusBadge status={inc.status} />
                  </div>
                  <div className="mt-2 text-sm font-medium">{inc.title}</div>
                  <div className="mt-1 text-mono text-[10px] text-muted-foreground">
                    Asignado a {inc.assignee} · abierto {inc.opened}
                  </div>
                </button>
              ))}
            </div>
          </Panel>
        </div>

        <div className="col-span-12 lg:col-span-7">
          <Panel title={selected.id} subtitle={selected.title}>
            <div className="space-y-6 p-6">
              <div className="grid grid-cols-3 gap-3">
                <Field label="Impacto" value={selected.impact} />
                <Field label="Estado" value={selected.status.replace("_", " ")} />
                <Field label="Asignado" value={selected.assignee} />
              </div>

              <div>
                <div className="mb-2 text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Sistemas afectados
                </div>
                <div className="flex flex-wrap gap-2">
                  {selected.affected.map((a) => (
                    <span
                      key={a}
                      className="text-mono rounded-md border border-[var(--edge)] bg-[var(--surface)]/60 px-2 py-1 text-[10px] text-foreground"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-3 text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Timeline
                </div>
                <ol className="relative space-y-3 border-l border-[var(--edge)] pl-5">
                  {selected.timeline.map((t, i) => (
                    <li key={i} className="relative">
                      <span className="absolute -left-[26px] top-1.5 size-2 rounded-full bg-[var(--brand)] glow-brand" />
                      <div className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        {t.t}
                      </div>
                      <div className="text-sm">{t.msg}</div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex gap-2 border-t border-[var(--edge)]/60 pt-4">
                <button className="rounded-md bg-[var(--brand)] px-3 py-1.5 text-xs font-semibold text-[var(--primary-foreground)]">
                  Asumir
                </button>
                <button className="rounded-md border border-[var(--edge)] px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-[var(--panel)]">
                  Escalar
                </button>
                <button className="rounded-md border border-[var(--edge)] px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-[var(--panel)]">
                  Marcar resuelto
                </button>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}

function ImpactPill({ impact }: { impact: Impact }) {
  const color =
    impact === "critical"
      ? "var(--danger)"
      : impact === "high"
        ? "var(--danger)"
        : impact === "medium"
          ? "var(--warn)"
          : "var(--brand)";
  return (
    <span
      className="text-mono rounded-sm px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-widest"
      style={{ color, background: `color-mix(in oklab, ${color} 12%, transparent)` }}
    >
      {impact}
    </span>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const label = status.replace("_", " ");
  const dot =
    status === "resolved"
      ? "var(--brand)"
      : status === "monitoring"
        ? "var(--brand)"
        : status === "in_progress"
          ? "var(--warn)"
          : "var(--danger)";
  return (
    <span className="flex items-center gap-1.5 text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
      <span
        className="size-1.5 rounded-full"
        style={{ background: dot, boxShadow: `0 0 6px ${dot}` }}
      />
      {label}
    </span>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-[var(--edge)] bg-[var(--surface)]/60 p-3">
      <div className="text-mono text-[9px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-sm font-medium capitalize">{value}</div>
    </div>
  );
}
