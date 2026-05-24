import type { Status } from "@/lib/mockData";

const map: Record<Status, { label: string; bg: string; ring: string; pulse: boolean }> = {
  online: { label: "Online", bg: "bg-[var(--brand)]", ring: "shadow-[0_0_8px_var(--brand-glow)]", pulse: false },
  warning: { label: "Warning", bg: "bg-[var(--warn)]", ring: "shadow-[0_0_8px_oklch(0.78_0.16_75/0.45)]", pulse: true },
  offline: { label: "Offline", bg: "bg-[var(--danger)]", ring: "shadow-[0_0_8px_oklch(0.66_0.22_22/0.45)]", pulse: true },
};

export function StatusDot({ status, label }: { status: Status; label?: boolean }) {
  const s = map[status];
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`size-1.5 rounded-full ${s.bg} ${s.ring} ${s.pulse ? "animate-pulse-dot" : ""}`} />
      {label && <span className="text-xs text-muted-foreground">{s.label}</span>}
    </span>
  );
}
