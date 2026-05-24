import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";
import { useMemo } from "react";

export function KpiCard({
  label,
  value,
  unit,
  data,
  color = "var(--brand)",
  footer,
  alarm,
}: {
  label: string;
  value: number;
  unit: string;
  data: number[];
  color?: string;
  footer?: React.ReactNode;
  alarm?: "warn" | "danger";
}) {
  const series = useMemo(() => data.map((v, i) => ({ i, v })), [data]);
  const alarmColor =
    alarm === "danger" ? "var(--danger)" : alarm === "warn" ? "var(--warn)" : color;
  return (
    <div className="relative overflow-hidden rounded-xl border border-[var(--edge)]/70 bg-[var(--panel)]/40 p-5 ring-1 ring-white/[0.02]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {label}
          </p>
          <motion.h3
            key={Math.round(value)}
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="text-mono mt-1 text-2xl font-semibold leading-none"
          >
            {value.toFixed(1)}
            <span className="ml-1 text-sm font-normal text-muted-foreground">{unit}</span>
          </motion.h3>
        </div>
        <div
          className="size-2 rounded-full"
          style={{ background: alarmColor, boxShadow: `0 0 8px ${alarmColor}` }}
        />
      </div>
      <div className="mt-3 h-12 -mx-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series}>
            <defs>
              <linearGradient id={`g-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={alarmColor} stopOpacity={0.45} />
                <stop offset="100%" stopColor={alarmColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="v"
              stroke={alarmColor}
              strokeWidth={1.5}
              fill={`url(#g-${label})`}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      {footer && <div className="mt-2">{footer}</div>}
    </div>
  );
}
