import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Panel } from "@/components/Panel";
import { initialLogs, type LogItem } from "@/lib/mockData";

export const Route = createFileRoute("/logs")({
  head: () => ({
    meta: [
      { title: "Logs · Sentinel Infra" },
      { name: "description", content: "Stream de eventos del sistema en tiempo real." },
    ],
  }),
  component: LogsPage,
});

const SAMPLES = [
  { level: "INFO" as const, message: "Heartbeat OK desde proxmox-node-b" },
  { level: "WARN" as const, message: "Latencia ether2 sobre 25ms" },
  { level: "AUTH" as const, message: "Sesión iniciada admin@10.0.4.155" },
  { level: "INFO" as const, message: "Snapshot diario completado backup-nas-01" },
  { level: "ERROR" as const, message: "ICMP timeout core-switch-02" },
  { level: "INFO" as const, message: "Cluster Proxmox sincronizado" },
  { level: "WARN" as const, message: "RAM vm-ubuntu-backup alcanza 92%" },
];

function nowTime() {
  return new Date().toLocaleTimeString("es-CR", { hour12: false });
}

function LogsPage() {
  const [logs, setLogs] = useState<LogItem[]>(initialLogs);

  useEffect(() => {
    const id = setInterval(() => {
      const s = SAMPLES[Math.floor(Math.random() * SAMPLES.length)];
      setLogs((l) => [
        { id: `${Date.now()}`, time: nowTime(), level: s.level, message: s.message },
        ...l.slice(0, 80),
      ]);
    }, 2500);
    return () => clearInterval(id);
  }, []);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Event logs</h1>
        <p className="mt-1 text-sm text-muted-foreground">Stream en vivo · últimos 80 eventos</p>
      </div>

      <Panel
        title="System log"
        right={
          <span className="text-mono flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground">
            <span className="size-2 animate-pulse-dot rounded-full bg-[var(--brand)]" /> LIVE
          </span>
        }
      >
        <div className="text-mono max-h-[70vh] overflow-y-auto p-4 text-[11px] leading-relaxed">
          {logs.map((l) => (
            <div key={l.id} className="flex gap-4 py-1">
              <span className="text-muted-foreground/60">[{l.time}]</span>
              <span
                className="w-12 font-semibold"
                style={{ color: levelColor(l.level) }}
              >
                {l.level}
              </span>
              <span className="text-foreground/80">{l.message}</span>
            </div>
          ))}
        </div>
      </Panel>
    </AppShell>
  );
}

function levelColor(l: LogItem["level"]) {
  if (l === "ERROR") return "var(--danger)";
  if (l === "WARN") return "var(--warn)";
  if (l === "AUTH") return "var(--brand)";
  return "oklch(0.65 0.15 220)";
}
