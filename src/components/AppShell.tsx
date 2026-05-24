import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Server,
  Network,
  Boxes,
  AlertTriangle,
  ScrollText,
  Users,
  Search,
  Radio,
} from "lucide-react";
import { useEffect, useState } from "react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, group: "Operación" },
  { to: "/servers", label: "Servidores", icon: Server, group: "Operación" },
  { to: "/network", label: "Mapa de red", icon: Network, group: "Operación" },
  { to: "/vms", label: "Máquinas virtuales", icon: Boxes, group: "Operación" },
  { to: "/soc", label: "SOC View", icon: Radio, group: "Comando" },
  { to: "/noc", label: "Modo TV / NOC", icon: LayoutDashboard, group: "Comando" },
  { to: "/incidents", label: "Incidentes", icon: AlertTriangle, group: "Análisis" },
  { to: "/stats", label: "Estadísticas", icon: ScrollText, group: "Análisis" },
  { to: "/alerts", label: "Alertas", icon: AlertTriangle, group: "Análisis" },
  { to: "/logs", label: "Logs", icon: ScrollText, group: "Análisis" },
  { to: "/users", label: "Usuarios", icon: Users, group: "Análisis" },
] as const;

function useClock() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const now = useClock();
  const groups = Array.from(new Set(nav.map((n) => n.group)));

  return (
    <div className="min-h-screen bg-[var(--surface)] text-foreground selection:bg-[var(--brand)]/30">
      <aside className="fixed inset-y-0 left-0 z-50 w-64 border-r border-[var(--edge)]/70 bg-[var(--surface)]/80 backdrop-blur-xl">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center gap-2.5 border-b border-[var(--edge)]/70 px-6">
            <div className="grid size-7 place-items-center rounded-md bg-[var(--brand)]/10 ring-1 ring-[var(--brand)]/40">
              <span className="size-2 animate-pulse-dot rounded-full bg-[var(--brand)] glow-brand" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight">Sentinel Infra</div>
              <div className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                NOC · CR
              </div>
            </div>
          </div>

          <nav className="flex-1 space-y-6 overflow-y-auto p-4">
            {groups.map((group) => (
              <div key={group} className="space-y-1">
                <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/70">
                  {group}
                </div>
                {nav
                  .filter((n) => n.group === group)
                  .map((item) => {
                    const active = pathname === item.to;
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                          active
                            ? "bg-[var(--panel)] text-foreground ring-1 ring-[var(--edge)]"
                            : "text-muted-foreground hover:bg-[var(--panel)]/50 hover:text-foreground"
                        }`}
                      >
                        <Icon className="size-4 shrink-0" strokeWidth={1.5} />
                        {item.label}
                      </Link>
                    );
                  })}
              </div>
            ))}
          </nav>

          <div className="border-t border-[var(--edge)]/70 p-4">
            <div className="flex items-center gap-3 rounded-md p-2">
              <div className="grid size-8 place-items-center rounded-full bg-[var(--panel)] text-[10px] font-medium text-muted-foreground ring-1 ring-[var(--edge)]">
                JD
              </div>
              <div className="leading-tight">
                <div className="text-xs font-medium">J. Delgado</div>
                <div className="text-[10px] text-muted-foreground">Network Lead</div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main className="pl-64">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[var(--edge)]/70 bg-[var(--surface)]/80 px-8 backdrop-blur-xl">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="size-2 animate-pulse-dot rounded-full bg-[var(--brand)] glow-brand" />
              <span className="text-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                System Health · Operational
              </span>
            </div>
            <div className="h-4 w-px bg-[var(--edge)]" />
            <div className="text-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              {now.toLocaleTimeString("es-CR", { hour12: false })} · CRC-SJO-DC1
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.5}
              />
              <input
                type="text"
                placeholder="Buscar telemetría…"
                className="text-mono w-72 rounded-md border border-[var(--edge)] bg-[var(--panel)]/40 py-1.5 pl-9 pr-3 text-xs placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-[var(--brand)]/50"
              />
            </div>
            <button className="flex items-center gap-2 rounded-md bg-[var(--brand)] px-3 py-1.5 text-xs font-semibold text-[var(--primary-foreground)] ring-1 ring-[var(--brand)] transition-transform hover:brightness-110 active:scale-95">
              <Radio className="size-3.5" strokeWidth={2} />
              Deploy Agent
            </button>
          </div>
        </header>

        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
