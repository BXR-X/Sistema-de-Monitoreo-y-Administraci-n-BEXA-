import type { ReactNode } from "react";

export function Panel({
  children,
  className = "",
  title,
  subtitle,
  right,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <div
      className={`rounded-xl border border-[var(--edge)]/70 bg-[var(--panel)]/40 ring-1 ring-white/[0.02] ${className}`}
    >
      {(title || right) && (
        <div className="flex items-center justify-between border-b border-[var(--edge)]/70 px-6 py-4">
          <div>
            {title && <h2 className="text-sm font-semibold tracking-tight">{title}</h2>}
            {subtitle && (
              <p className="mt-0.5 text-[11px] text-muted-foreground">{subtitle}</p>
            )}
          </div>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}
