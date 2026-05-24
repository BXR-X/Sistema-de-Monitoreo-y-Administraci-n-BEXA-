import { useEffect, useState } from "react";

export type Status = "online" | "warning" | "offline";

export interface Asset {
  id: string;
  hostname: string;
  kind: "server" | "router" | "switch" | "vm" | "nas";
  model: string;
  ip: string;
  os: string;
  status: Status;
  cpu: number;
  ram: number;
  ramTotal: number;
  temp: number;
  uptimeDays: number;
}

export interface AlertItem {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  source: string;
  time: string;
}

export interface LogItem {
  id: string;
  time: string;
  level: "INFO" | "WARN" | "AUTH" | "ERROR";
  message: string;
}

export const initialAssets: Asset[] = [
  { id: "1", hostname: "core-router-01", kind: "router", model: "MikroTik CCR2004", ip: "192.168.1.1", os: "RouterOS v7", status: "online", cpu: 14, ram: 1.2, ramTotal: 4, temp: 42, uptimeDays: 142 },
  { id: "2", hostname: "proxmox-node-a", kind: "server", model: "PowerEdge R740", ip: "10.0.0.55", os: "Debian 12", status: "warning", cpu: 78, ram: 22.4, ramTotal: 32, temp: 68, uptimeDays: 88 },
  { id: "3", hostname: "proxmox-node-b", kind: "server", model: "PowerEdge R740", ip: "10.0.0.56", os: "Debian 12", status: "online", cpu: 41, ram: 14.1, ramTotal: 32, temp: 52, uptimeDays: 88 },
  { id: "4", hostname: "edge-vpn-gw", kind: "router", model: "MikroTik hAP ax3", ip: "10.0.0.1", os: "RouterOS v7", status: "online", cpu: 22, ram: 0.6, ramTotal: 1, temp: 38, uptimeDays: 201 },
  { id: "5", hostname: "core-switch-02", kind: "switch", model: "Ubiquiti USW-48", ip: "10.0.0.2", os: "UniFi OS", status: "offline", cpu: 0, ram: 0, ramTotal: 1, temp: 0, uptimeDays: 0 },
  { id: "6", hostname: "backup-nas-01", kind: "nas", model: "Synology DS920+", ip: "10.0.0.200", os: "DSM 7.2", status: "online", cpu: 18, ram: 3.1, ramTotal: 8, temp: 34, uptimeDays: 312 },
  { id: "7", hostname: "vm-sql-prod", kind: "vm", model: "KVM Virtual Machine", ip: "172.16.10.4", os: "Ubuntu 22.04", status: "online", cpu: 56, ram: 11.2, ramTotal: 16, temp: 0, uptimeDays: 22 },
  { id: "8", hostname: "vm-web-01", kind: "vm", model: "KVM Virtual Machine", ip: "172.16.10.5", os: "Alpine 3.19", status: "online", cpu: 12, ram: 0.9, ramTotal: 2, temp: 0, uptimeDays: 14 },
  { id: "9", hostname: "vm-ubuntu-backup", kind: "vm", model: "KVM Virtual Machine", ip: "172.16.10.9", os: "Ubuntu 24.04", status: "warning", cpu: 91, ram: 3.7, ramTotal: 4, temp: 0, uptimeDays: 6 },
];

export const initialAlerts: AlertItem[] = [
  { id: "a1", severity: "critical", title: "core-switch-02 desconectado", source: "10.0.0.2", time: "02:41:04" },
  { id: "a2", severity: "critical", title: "vm-ubuntu-backup: RAM 92%", source: "172.16.10.9", time: "02:36:18" },
  { id: "a3", severity: "warning", title: "Temperatura alta — Rack B-04", source: "proxmox-node-a", time: "02:38:12" },
  { id: "a4", severity: "warning", title: "Pico de tráfico ether1 (850Mbps)", source: "core-router-01", time: "02:30:45" },
  { id: "a5", severity: "info", title: "vm-ubuntu-backup reiniciada", source: "proxmox-node-b", time: "02:15:55" },
];

export const initialLogs: LogItem[] = [
  { id: "l1", time: "14:02:11", level: "INFO", message: "Proxmox Cluster sincronizado en Node-A y Node-B." },
  { id: "l2", time: "14:08:45", level: "WARN", message: "Volumen 'zfs-pool-01' alcanzó 85% de capacidad." },
  { id: "l3", time: "14:12:02", level: "AUTH", message: "Usuario 'admin_cr' inició sesión desde 10.0.4.155." },
  { id: "l4", time: "14:15:33", level: "INFO", message: "BGP peering establecido con AS12345 (uplink primario)." },
  { id: "l5", time: "14:19:08", level: "ERROR", message: "core-switch-02 dejó de responder a ICMP." },
  { id: "l6", time: "14:22:41", level: "INFO", message: "Snapshot diario completado en backup-nas-01." },
  { id: "l7", time: "14:25:10", level: "WARN", message: "Latencia elevada en interfaz ether2 (28ms)." },
];

function jitter(value: number, amp: number, min = 0, max = 100) {
  const next = value + (Math.random() - 0.5) * amp;
  return Math.max(min, Math.min(max, Math.round(next * 10) / 10));
}

export function useLiveAssets() {
  const [assets, setAssets] = useState<Asset[]>(initialAssets);

  useEffect(() => {
    const id = setInterval(() => {
      setAssets((prev) =>
        prev.map((a) => {
          if (a.status === "offline") return a;
          return {
            ...a,
            cpu: jitter(a.cpu, 8, 1, 99),
            ram: Math.round(jitter(a.ram, 0.4, 0, a.ramTotal) * 10) / 10,
            temp: a.temp ? jitter(a.temp, 1.5, 25, 85) : 0,
          };
        }),
      );
    }, 1800);
    return () => clearInterval(id);
  }, []);

  return assets;
}

export function useLiveKpis() {
  const [data, setData] = useState({
    cpu: 42.8,
    ram: 67.1,
    netMbps: 124,
    storage: 88.4,
  });
  useEffect(() => {
    const id = setInterval(() => {
      setData((d) => ({
        cpu: jitter(d.cpu, 6, 5, 95),
        ram: jitter(d.ram, 3, 20, 95),
        netMbps: jitter(d.netMbps, 22, 20, 950),
        storage: jitter(d.storage, 0.3, 60, 99),
      }));
    }, 1500);
    return () => clearInterval(id);
  }, []);
  return data;
}

export function useTimeseries(points = 24, base = 60, amp = 25) {
  const [series, setSeries] = useState(() =>
    Array.from({ length: points }, (_, i) => ({
      t: `${String((i + 1) % 24).padStart(2, "0")}:00`,
      ingress: Math.max(10, base + Math.sin(i / 2) * amp + (Math.random() - 0.5) * 15),
      egress: Math.max(5, base * 0.35 + Math.cos(i / 2) * (amp * 0.4) + (Math.random() - 0.5) * 10),
    })),
  );
  useEffect(() => {
    const id = setInterval(() => {
      setSeries((s) => {
        const last = s[s.length - 1];
        const next = {
          t: last.t,
          ingress: Math.max(10, last.ingress + (Math.random() - 0.5) * 20),
          egress: Math.max(5, last.egress + (Math.random() - 0.5) * 12),
        };
        return [...s.slice(1), next];
      });
    }, 2000);
    return () => clearInterval(id);
  }, []);
  return series;
}

export function statusColor(s: Status) {
  if (s === "online") return "var(--brand)";
  if (s === "warning") return "var(--warn)";
  return "var(--danger)";
}

export function formatUptime(days: number) {
  if (!days) return "—";
  // Deterministic derivation — avoids SSR/CSR hydration mismatch.
  const h = (days * 7) % 24;
  return `${days}d ${String(h).padStart(2, "0")}h`;
}
