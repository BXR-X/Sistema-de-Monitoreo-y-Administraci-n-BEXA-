import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Panel } from "@/components/Panel";
import { useLiveAssets, useLiveKpis } from "@/lib/mockData";
import { useEffect, useState } from "react";
import { Activity, Globe, ShieldAlert, Zap } from "lucide-react";

export const Route = createFileRoute("/soc")({
  head: () => ({
    meta: [
      { title: "SOC View · Sentinel Infra" },
      { name: "description", content: "Vista global de operaciones de seguridad con mapa, conexiones en vivo y feed de eventos." },
    ],
  }),
  component: SocPage,
});

// Lat/Lng of major datacenters / POPs, mapped to an equirectangular 1000x500 canvas.
type Site = { id: string; city: string; country: string; lat: number; lng: number; role: "hub" | "edge" | "client" };

const SITES: Site[] = [
  { id: "sjo", city: "San José", country: "CR", lat: 9.93, lng: -84.08, role: "hub" },
  { id: "mia", city: "Miami", country: "US", lat: 25.76, lng: -80.19, role: "edge" },
  { id: "nyc", city: "New York", country: "US", lat: 40.71, lng: -74.0, role: "edge" },
  { id: "sao", city: "São Paulo", country: "BR", lat: -23.55, lng: -46.63, role: "client" },
  { id: "mex", city: "Ciudad de México", country: "MX", lat: 19.43, lng: -99.13, role: "client" },
  { id: "mad", city: "Madrid", country: "ES", lat: 40.41, lng: -3.7, role: "edge" },
  { id: "fra", city: "Frankfurt", country: "DE", lat: 50.11, lng: 8.68, role: "edge" },
  { id: "lon", city: "Londres", country: "UK", lat: 51.5, lng: -0.12, role: "client" },
  { id: "sin", city: "Singapur", country: "SG", lat: 1.35, lng: 103.82, role: "edge" },
  { id: "tok", city: "Tokio", country: "JP", lat: 35.68, lng: 139.69, role: "client" },
  { id: "syd", city: "Sídney", country: "AU", lat: -33.87, lng: 151.21, role: "client" },
  { id: "lax", city: "Los Ángeles", country: "US", lat: 34.05, lng: -118.24, role: "client" },
  { id: "bog", city: "Bogotá", country: "CO", lat: 4.71, lng: -74.07, role: "client" },
];

const W = 1000;
const H = 500;
function project(lat: number, lng: number) {
  return { x: ((lng + 180) / 360) * W, y: ((90 - lat) / 180) * H };
}

const HUB = SITES[0];
const LINKS = SITES.slice(1).map((s) => ({ from: HUB, to: s }));

type FeedEvent = { id: number; level: "info" | "warn" | "crit"; site: string; msg: string };
const EVENT_TEMPLATES: Omit<FeedEvent, "id" | "site">[] = [
  { level: "info", msg: "Handshake TLS 1.3 establecido" },
  { level: "info", msg: "Sesión BGP estable · 1.2M rutas" },
  { level: "warn", msg: "Latencia p95 elevada (148ms)" },
  { level: "crit", msg: "Intento de brute-force SSH bloqueado" },
  { level: "warn", msg: "Pico de tráfico 920Mbps" },
  { level: "info", msg: "Snapshot replicado · 12.4GB" },
  { level: "crit", msg: "Anomalía DDoS detectada · scrubbing" },
  { level: "info", msg: "Túnel WireGuard re-keyed" },
  { level: "warn", msg: "Certificado expira en 14d" },
];

function SocPage() {
  const assets = useLiveAssets();
  const kpis = useLiveKpis();
  const online = assets.filter((a) => a.status === "online").length;
  const warn = assets.filter((a) => a.status === "warning").length;
  const off = assets.filter((a) => a.status === "offline").length;

  const [feed, setFeed] = useState<FeedEvent[]>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      const tpl = EVENT_TEMPLATES[Math.floor(Math.random() * EVENT_TEMPLATES.length)];
      const site = SITES[Math.floor(Math.random() * SITES.length)];
      setFeed((f) => [
        { id: Date.now() + Math.random(), site: `${site.city} (${site.country})`, ...tpl },
        ...f.slice(0, 24),
      ]);
    }, 900);
    return () => clearInterval(id);
  }, []);

  return (
    <AppShell>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <div className="text-mono text-[10px] uppercase tracking-widest text-[var(--brand)]">
            ◉ live · global ops
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Security Operations Center</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Vista global · conexiones, telemetría y eventos en tiempo real
          </p>
        </div>
        <div className="flex gap-3">
          <Stat label="Online" value={online} accent="var(--brand)" />
          <Stat label="Warning" value={warn} accent="var(--warn)" />
          <Stat label="Offline" value={off} accent="var(--danger)" />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-9">
          <Panel title="Mapa global de operaciones" subtitle="13 POPs · 142 enlaces activos">
            <div className="relative aspect-[2/1] w-full overflow-hidden bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.07),transparent_70%)]">
              <WorldMap tick={tick} />
            </div>
          </Panel>
        </div>

        <div className="col-span-12 lg:col-span-3">
          <Panel title="Live event feed" subtitle="auto · 0.9s">
            <div className="h-[500px] overflow-hidden">
              <div className="flex flex-col gap-px text-mono text-[10.5px]">
                {feed.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-start gap-2 border-b border-[var(--edge)]/40 px-3 py-2 animate-fade-in"
                  >
                    <span
                      className="mt-1 size-1.5 shrink-0 rounded-full"
                      style={{
                        background:
                          e.level === "crit"
                            ? "var(--danger)"
                            : e.level === "warn"
                              ? "var(--warn)"
                              : "var(--brand)",
                        boxShadow: `0 0 6px ${
                          e.level === "crit"
                            ? "var(--danger)"
                            : e.level === "warn"
                              ? "var(--warn)"
                              : "var(--brand)"
                        }`,
                      }}
                    />
                    <div className="leading-tight">
                      <div className="text-foreground">{e.msg}</div>
                      <div className="text-muted-foreground/70">{e.site}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
        </div>

        <div className="col-span-12 grid grid-cols-2 gap-5 lg:col-span-12 lg:grid-cols-4">
          <Tile icon={Globe} label="Tráfico global" value={`${kpis.netMbps.toFixed(0)} Mbps`} sub="ingress + egress" />
          <Tile icon={Activity} label="CPU promedio" value={`${kpis.cpu.toFixed(1)}%`} sub="13 nodos" />
          <Tile icon={ShieldAlert} label="Amenazas bloqueadas" value="1,284" sub="últimas 24h" />
          <Tile icon={Zap} label="Latencia media" value="38ms" sub="p50 inter-POP" />
        </div>
      </div>
    </AppShell>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-[var(--edge)] bg-[var(--panel)]/60 px-3 py-1.5">
      <span className="size-1.5 rounded-full" style={{ background: accent, boxShadow: `0 0 8px ${accent}` }} />
      <span className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">{label}</span>
      <span className="text-mono text-sm font-semibold tabular-nums">{value}</span>
    </div>
  );
}

function Tile({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: typeof Globe;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-lg border border-[var(--edge)] bg-[var(--panel)]/40 p-4">
      <div className="flex items-center gap-2 text-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        <Icon className="size-3.5" strokeWidth={1.5} /> {label}
      </div>
      <div className="mt-2 text-2xl font-semibold tabular-nums">{value}</div>
      <div className="text-mono text-[10px] text-muted-foreground/70">{sub}</div>
    </div>
  );
}

function WorldMap({ tick }: { tick: number }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full">
      <defs>
        <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgb(16,185,129)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="rgb(16,185,129)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="linkGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgb(16,185,129)" stopOpacity="0.7" />
          <stop offset="100%" stopColor="rgb(16,185,129)" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      {/* lat/lng grid */}
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={`v${i}`}
          x1={(i * W) / 12}
          y1={0}
          x2={(i * W) / 12}
          y2={H}
          stroke="rgba(255,255,255,0.04)"
          strokeWidth={1}
        />
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <line
          key={`h${i}`}
          x1={0}
          y1={(i * H) / 6}
          x2={W}
          y2={(i * H) / 6}
          stroke="rgba(255,255,255,0.04)"
          strokeWidth={1}
        />
      ))}

      {/* dotted continents-ish backdrop */}
      {Array.from({ length: 380 }).map((_, i) => {
        const x = (i * 53) % W;
        const y = (i * 97) % H;
        const inWater = Math.sin(x / 80) + Math.cos(y / 60) > 0.4;
        if (!inWater) return null;
        return <circle key={i} cx={x} cy={y} r={0.9} fill="rgba(255,255,255,0.12)" />;
      })}

      {/* links */}
      {LINKS.map((l, i) => {
        const a = project(l.from.lat, l.from.lng);
        const b = project(l.to.lat, l.to.lng);
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 - Math.abs(b.x - a.x) * 0.18;
        const d = `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`;
        const phase = ((tick * 0.18 + i * 0.13) % 1 + 1) % 1;
        // sample point on quadratic Bezier
        const t = phase;
        const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * mx + t * t * b.x;
        const py = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * my + t * t * b.y;
        return (
          <g key={i}>
            <path d={d} stroke="url(#linkGrad)" strokeWidth={0.9} fill="none" opacity={0.6} />
            <circle cx={px} cy={py} r={2} fill="rgb(16,185,129)">
              <animate attributeName="opacity" values="1;0.3;1" dur="1.2s" repeatCount="indefinite" />
            </circle>
          </g>
        );
      })}

      {/* sites */}
      {SITES.map((s) => {
        const p = project(s.lat, s.lng);
        const isHub = s.role === "hub";
        return (
          <g key={s.id} transform={`translate(${p.x},${p.y})`}>
            {isHub && <circle r={22} fill="url(#hubGlow)" />}
            <circle
              r={isHub ? 5 : 3}
              fill={isHub ? "rgb(16,185,129)" : "rgba(16,185,129,0.85)"}
              stroke="rgba(255,255,255,0.85)"
              strokeWidth={isHub ? 1.2 : 0.6}
            />
            {isHub && (
              <circle r={5} fill="none" stroke="rgb(16,185,129)" strokeWidth={1}>
                <animate attributeName="r" values="5;18;5" dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0;0.9" dur="2.4s" repeatCount="indefinite" />
              </circle>
            )}
            <text
              x={isHub ? 9 : 6}
              y={3}
              fontSize={isHub ? 10 : 8}
              fill="rgba(255,255,255,0.85)"
              fontFamily="ui-monospace, monospace"
            >
              {s.city}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
