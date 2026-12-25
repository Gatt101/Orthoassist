import type { ReportRecord } from "@/lib/data/types";

type Level = ReportRecord["severity"];

export const TRIAGE: Record<Level, { className: string; label: string }> = {
  RED: { className: "bg-triage-red", label: "Red" },
  AMBER: { className: "bg-triage-amber", label: "Amber" },
  GREEN: { className: "bg-triage-green", label: "Green" },
};

export function Triage({ level }: { level: Level }) {
  const { className, label } = TRIAGE[level];
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden className={`size-2.5 rounded-full ${className}`} />
      {label}
    </span>
  );
}

/** Teal while the machine's draft stands, wax while a clinician has it, solid once signed off. */
const STATUS: Record<ReportRecord["status"], { className: string; label: string }> = {
  draft: { className: "border-machine", label: "Draft" },
  reviewing: { className: "border-wax", label: "In review" },
  finalized: { className: "border-foreground bg-foreground", label: "Finalized" },
};

export function ReportStatus({ status }: { status: ReportRecord["status"] }) {
  const { className, label } = STATUS[status] ?? { className: "border-input", label: status };
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden className={`size-2.5 rounded-[2px] border-2 ${className}`} />
      {label}
    </span>
  );
}
