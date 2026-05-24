import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Panel } from "@/components/Panel";
import { useLiveAssets, type Asset } from "@/lib/mockData";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/network")({
  head: () => ({
    meta: [
      { title: "Mapa de red · Sentinel Infra" },
      { name: "description", content: "Topología jerárquica de la red con enlaces y tráfico en vivo." },
    ],
  }),
  component: NetworkPage,
});

const W = 1200;
const H = 620;

function NetworkPage() {
  const assets = useLiveAssets();
  const router = assets.find((a) => a.kind === "router") ?? assets[0];
  const switches = assets.filter((a) => a.kind === "switch");
  const endpoints = assets.filter((a) => a.kind !== "router" && a.kind !== "switch");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60);
    return () => clearInterval(id);
  }, []);

  // Compute positions
  const internet = { x: W / 2, y: 50 };
  const routerPos = { x: W / 2, y: 160 };
  const switchPositions = (switches.length ? switches : [router]).map((s, i, arr) => ({
    asset: s,
    x: ((i + 1) * W) / (arr.length + 1),
    y: 310,
  }));
  const endpointMap = switchPositions.map((sw, si, arr) => {
    const slice = endpoints.filter((_, k) => k % arr.length === si);
    return slice.map((e, ei) => ({
      asset: e,
      x: sw.x - 90 + (ei % 3) * 90,
      y: 480 + Math.floor(ei / 3) * 90,
      parent: sw,
    }));
  }).flat();

  const links = [
    { from: internet, to: routerPos, key: "i-r" },
    ...switchPositions.map((sw, i) => ({ from: routerPos, to: { x: sw.x, y: sw.y }, key: `r-s${i}` })),
    ...endpointMap.map((e, i) => ({ from: { x: e.parent.x, y: e.parent.y }, to: { x: e.x, y: e.y }, key: `s-e${i}` })),
  ];

  return (
    <AppShell>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <div className="text-mono text-[10px] uppercase tracking-widest text-[var(--brand)]">
            ◉ live topology
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Mapa de red</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Topología jerárquica · tráfico simulado por enlace
          </p>
        </div>
        <div className="flex gap-6">
          <Legend label="Online" color="var(--brand)" />
          <Legend label="Warning" color="var(--warn)" />
          <Legend label="Offline" color="var(--danger)" />
        </div>
      </div>

      <Panel title="Topología" subtitle={`${assets.length} dispositivos · ${links.length} enlaces`}>
        <div className="relative overflow-hidden">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-[620px] w-full">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={1} />
              </pattern>
              <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgb(16,185,129)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="rgb(16,185,129)" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect width={W} height={H} fill="url(#grid)" />

            {/* Links */}
            {links.map((l) => {
              const mx = (l.from.x + l.to.x) / 2;
              const my = (l.from.y + l.to.y) / 2;
              return (
                <g key={l.key}>
                  <line
                    x1={l.from.x}
                    y1={l.from.y}
                    x2={l.to.x}
                    y2={l.to.y}
                    stroke="rgba(16,185,129,0.35)"
                    strokeWidth={1.2}
                  />
                  {/* moving packet */}
                  <Packet from={l.from} to={l.to} tick={tick} offset={l.key.length} />
                  <text x={mx + 4} y={my - 4} fontSize={8} fill="rgba(255,255,255,0.3)" fontFamily="ui-monospace, monospace">
                    {Math.floor((Math.sin(tick / 30 + l.key.length) + 1) * 60)}Mb
                  </text>
                </g>
              );
            })}

            {/* Internet cloud */}
            <g transform={`translate(${internet.x},${internet.y})`}>
              <rect x={-60} y={-22} width={120} height={44} rx={22} fill="var(--panel)" stroke="var(--edge)" />
              <text textAnchor="middle" y={5} fontSize={11} fill="rgba(255,255,255,0.7)" fontFamily="ui-monospace, monospace">
                ☁ INTERNET
              </text>
            </g>

            {/* Router */}
            <Node pos={routerPos} asset={router} kind="router" />

            {/* Switches */}
            {switchPositions.map((sw) => (
              <Node key={sw.asset.id} pos={{ x: sw.x, y: sw.y }} asset={sw.asset} kind="switch" />
            ))}

            {/* Endpoints */}
            {endpointMap.map((e) => (
              <Node key={e.asset.id} pos={{ x: e.x, y: e.y }} asset={e.asset} kind="endpoint" />
            ))}
          </svg>
        </div>
      </Panel>
    </AppShell>
  );
}

function Packet({
  from,
  to,
  tick,
  offset,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  tick: number;
  offset: number;
}) {
  const t = ((tick * 0.012 + offset * 0.07) % 1 + 1) % 1;
  const x = from.x + (to.x - from.x) * t;
  const y = from.y + (to.y - from.y) * t;
  return <circle cx={x} cy={y} r={2.5} fill="rgb(16,185,129)" opacity={0.95} />;
}

function Node({
  pos,
  asset,
  kind,
}: {
  pos: { x: number; y: number };
  asset: Asset;
  kind: "router" | "switch" | "endpoint";
}) {
  const color =
    asset.status === "online" ? "rgb(16,185,129)" : asset.status === "warning" ? "rgb(245,158,11)" : "rgb(239,68,68)";
  const w = kind === "endpoint" ? 130 : 160;
  const h = kind === "endpoint" ? 44 : 56;

  return (
    <g transform={`translate(${pos.x - w / 2},${pos.y - h / 2})`}>
      {asset.status === "online" && (
        <circle cx={w / 2} cy={h / 2} r={50} fill="url(#nodeGlow)" />
      )}
      <rect
        width={w}
        height={h}
        rx={8}
        fill="var(--panel)"
        stroke={kind === "router" ? color : "var(--edge)"}
        strokeWidth={kind === "router" ? 1.5 : 1}
      />
      <circle cx={12} cy={h / 2} r={3.5} fill={color}>
        {asset.status === "online" && (
          <animate attributeName="opacity" values="1;0.4;1" dur="1.8s" repeatCount="indefinite" />
        )}
      </circle>
      <text
        x={22}
        y={kind === "endpoint" ? 18 : 22}
        fontSize={kind === "endpoint" ? 10 : 11}
        fill="rgba(255,255,255,0.92)"
        fontFamily="ui-monospace, monospace"
        fontWeight={600}
      >
        {asset.hostname}
      </text>
      <text
        x={22}
        y={kind === "endpoint" ? 32 : 38}
        fontSize={9}
        fill="rgba(255,255,255,0.45)"
        fontFamily="ui-monospace, monospace"
      >
        {asset.ip} · {asset.kind.toUpperCase()}
      </text>
      {kind !== "endpoint" && (
        <text x={w - 8} y={h - 8} fontSize={9} fill="rgba(255,255,255,0.5)" textAnchor="end" fontFamily="ui-monospace, monospace">
          CPU {asset.cpu}%
        </text>
      )}
    </g>
  );
}

function Legend({ label, color }: { label: string; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="size-2 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
      <span className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">{label}</span>
    </div>
  );
}
