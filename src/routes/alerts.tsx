import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Panel } from "@/components/Panel";
import { initialAlerts } from "@/lib/mockData";

export const Route = createFileRoute("/alerts")({
  head: () => ({
    meta: [
      { title: "Alertas · Sentinel Infra" },
      { name: "description", content: "Centro de alertas activas y triajes." },
    ],
  }),
  component: AlertsPage,
});

function AlertsPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Centro de alertas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {initialAlerts.filter((a) => a.severity === "critical").length} críticas ·{" "}
          {initialAlerts.filter((a) => a.severity === "warning").length} warnings
        </p>
      </div>

      <Panel>
        <div className="divide-y divide-[var(--edge)]/70">
          {initialAlerts.map((a) => {
            const c =
              a.severity === "critical"
                ? "var(--danger)"
                : a.severity === "warning"
                  ? "var(--warn)"
                  : "var(--brand)";
            return (
              <div key={a.id} className="flex items-center gap-4 px-6 py-4">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ background: c, boxShadow: `0 0 8px ${c}` }}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">{a.title}</div>
                  <div className="text-mono mt-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                    {a.source}
                  </div>
                </div>
                <span
                  className="text-mono rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest"
                  style={{ color: c, background: `${c}1a`, border: `1px solid ${c}33` }}
                >
                  {a.severity}
                </span>
                <span className="text-mono text-[11px] text-muted-foreground">{a.time}</span>
                <button className="text-mono rounded-md border border-[var(--edge)] px-3 py-1 text-[10px] uppercase tracking-widest text-muted-foreground hover:bg-[var(--edge)]/40 hover:text-foreground">
                  Ack
                </button>
              </div>
            );
          })}
        </div>
      </Panel>
    </AppShell>
  );
}
