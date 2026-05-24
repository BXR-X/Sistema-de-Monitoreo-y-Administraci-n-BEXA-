import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Panel } from "@/components/Panel";

export const Route = createFileRoute("/users")({
  head: () => ({
    meta: [
      { title: "Usuarios · Sentinel Infra" },
      { name: "description", content: "Roles: admin, técnico, viewer." },
    ],
  }),
  component: UsersPage,
});

const users = [
  { name: "J. Delgado", email: "admin@sentinel.cr", role: "Admin", color: "var(--brand)" },
  { name: "M. Vargas", email: "mvargas@sentinel.cr", role: "Técnico", color: "var(--warn)" },
  { name: "S. Rojas", email: "srojas@sentinel.cr", role: "Viewer", color: "oklch(0.65 0.15 220)" },
];

function UsersPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Usuarios & roles</h1>
        <p className="mt-1 text-sm text-muted-foreground">RBAC: admin · técnico · viewer</p>
      </div>
      <Panel>
        <div className="divide-y divide-[var(--edge)]/70">
          {users.map((u) => (
            <div key={u.email} className="flex items-center gap-4 px-6 py-4">
              <div className="grid size-9 place-items-center rounded-full bg-[var(--edge)] text-mono text-xs">
                {u.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium">{u.name}</div>
                <div className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {u.email}
                </div>
              </div>
              <span
                className="text-mono rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest"
                style={{ color: u.color, background: `${u.color}1a`, border: `1px solid ${u.color}33` }}
              >
                {u.role}
              </span>
            </div>
          ))}
        </div>
      </Panel>
    </AppShell>
  );
}
