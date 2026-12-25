import type { ReactNode } from "react";

import { Page } from "@/components/layout/Page";
import { Card } from "@/components/ui/card";
import { Triage, TRIAGE } from "@/components/ui/triage";
import type { DoctorDashboardData } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const LEVELS = ["RED", "AMBER", "GREEN"] as const;

function Panel({
  children,
  className,
  description,
  title,
}: {
  children: ReactNode;
  className?: string;
  description?: string;
  title: string;
}) {
  return (
    <Card className={cn("flex flex-col", className)}>
      <h2 className="text-lg tracking-[-0.01em]">{title}</h2>
      {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      <div className="mt-6 flex-1">{children}</div>
    </Card>
  );
}

/** Rounds up to 10, 20, 50, 100... so the half-way tick stays a whole number. */
function niceMax(value: number): number {
  const power = 10 ** Math.floor(Math.log10(Math.max(value, 10)));
  return ([1, 2, 4, 5, 10].find((step) => step * power >= value) ?? 10) * power;
}

function MonthlyTrendChart({ data }: { data: DoctorDashboardData["monthlyCases"] }) {
  const max = niceMax(Math.max(...data.flatMap((item) => [item.total, item.critical]), 1));
  const top = (value: number) => 100 - (value / max) * 100;
  const points = (key: "critical" | "total") =>
    data.map((item, index) => `${((index + 0.5) / data.length) * 100},${top(item[key])}`).join(" ");

  return (
    <div>
      <div className="flex gap-6 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="h-0.5 w-4 bg-machine" />
          All cases
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="h-0.5 w-4 bg-critical" />
          Critical
        </span>
      </div>

      <div className="mt-8 flex h-56 gap-3 text-xs tabular-nums text-muted-foreground">
        <div aria-hidden className="flex -translate-y-2 flex-col justify-between text-right" style={{ height: "calc(100% + 16px)" }}>
          <span>{max}</span>
          <span>{max / 2}</span>
          <span>0</span>
        </div>
        <div className="relative flex-1">
          {[0, 50, 100].map((line) => (
            <span aria-hidden className="absolute inset-x-0 h-px bg-border" key={line} style={{ top: `${line}%` }} />
          ))}
          <svg
            aria-hidden
            className="absolute inset-0 size-full overflow-visible motion-safe:animate-reveal"
            fill="none"
            preserveAspectRatio="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 100 100"
          >
            <polyline className="stroke-critical" points={points("critical")} vectorEffect="non-scaling-stroke" />
            <polyline className="stroke-machine" points={points("total")} vectorEffect="non-scaling-stroke" />
          </svg>
          <ul className="absolute inset-0 flex">
            {data.map((item, index) => (
              <li
                className="group relative flex-1 outline-none"
                key={`${item.month}-${index}`}
                tabIndex={0}
              >
                <span className="sr-only">{`${item.month}: ${item.total} cases, ${item.critical} critical`}</span>
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-1/2 w-px bg-muted-foreground opacity-0 transition-opacity group-hover:opacity-60 group-focus-visible:opacity-60"
                />
                {(["critical", "total"] as const).map((key) => (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card transition-transform group-hover:scale-150 group-focus-visible:scale-150",
                      key === "total" ? "bg-machine" : "bg-critical"
                    )}
                    key={key}
                    style={{ top: `${top(item[key])}%` }}
                  />
                ))}
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute top-0 z-10 grid w-max gap-1 rounded-lg border bg-popover px-3 py-2 text-sm text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100",
                    index < data.length / 2 ? "left-[calc(50%+12px)]" : "right-[calc(50%+12px)]"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="h-0.5 w-3 bg-machine" />
                    <b className="font-medium text-foreground">{item.total}</b> cases
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="h-0.5 w-3 bg-critical" />
                    <b className="font-medium text-foreground">{item.critical}</b> critical
                  </span>
                </span>
                <span aria-hidden className="absolute inset-x-0 top-full pt-3 text-center">
                  {item.month}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="h-6" />
    </div>
  );
}

function TriageMix({ data }: { data: DoctorDashboardData["triageDistribution"] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const rows = LEVELS.map((level) => {
    const count = data.find((item) => item.level === level)?.count ?? 0;
    return { count, level, share: total > 0 ? Math.round((count / total) * 100) : 0 };
  });

  return (
    <div className="flex h-full flex-col justify-between gap-8">
      <div>
        <p className="text-[56px] leading-none tracking-[-0.04em]">{total}</p>
        <p className="mt-2 text-sm text-muted-foreground">cases triaged</p>
      </div>
      <div>
        <div aria-hidden className="flex h-3 gap-0.5 overflow-hidden rounded bg-muted motion-safe:animate-reveal">
          {rows.map(({ count, level }) =>
            count > 0 ? <span className={TRIAGE[level].className} key={level} style={{ flexGrow: count }} /> : null
          )}
        </div>
        <ul className="mt-4 divide-y">
          {rows.map(({ count, level, share }) => (
            <li className="flex items-center py-3 tabular-nums" key={level}>
              <span className="flex-1">
                <Triage level={level} />
              </span>
              <span>{count}</span>
              <span className="w-14 text-right text-muted-foreground">{share}%</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function TurnaroundBars({ data }: { data: DoctorDashboardData["reportTurnaround"] }) {
  const max = Math.max(...data.map((item) => item.avgHours), 1);

  return (
    <ul className="grid gap-5">
      {data.map((item, index) => (
        <li className="flex items-center gap-4 tabular-nums" key={`${item.week}-${index}`}>
          <span className="w-8 text-muted-foreground">{item.week}</span>
          <span className="flex-1">
            <span
              aria-hidden
              className={cn(
                "block h-3 rounded-r motion-safe:animate-reveal",
                index === data.length - 1 ? "bg-machine" : "bg-input"
              )}
              style={{ width: `${(item.avgHours / max) * 100}%` }}
            />
          </span>
          <span className="w-12 text-right">{item.avgHours}h</span>
        </li>
      ))}
    </ul>
  );
}

export function DoctorDashboardOverview({ data }: { data: DoctorDashboardData }) {
  return (
    <Page description="Case load, triage mix and report turnaround" title="Dashboard">
      <div className="grid gap-4">
        <dl className="grid gap-px overflow-hidden rounded-xl border bg-border grid-cols-2 xl:grid-cols-4">
          {data.summary.map((item) => (
            <div className="flex flex-col bg-card p-4 md:p-6" key={item.label}>
              <dt className="text-sm text-muted-foreground">{item.label}</dt>
              <dd className="mt-3 text-[36px] md:text-[44px] leading-none tracking-[-0.04em]">{item.value}</dd>
              <dd className="mt-3 text-sm text-muted-foreground">{item.change}</dd>
            </div>
          ))}
        </dl>

        <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
          {/* The one film on the page: it stays dark in both themes, like a lightbox. */}
          <Panel
            className="dark min-w-0"
            description="All studies against critical findings"
            title="Monthly cases"
          >
            <MonthlyTrendChart data={data.monthlyCases} />
          </Panel>
          <Panel title="Triage mix">
            <TriageMix data={data.triageDistribution} />
          </Panel>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel description="Average hours from study to report, by week" title="Report turnaround">
            <TurnaroundBars data={data.reportTurnaround} />
          </Panel>
          <Panel title="Alerts">
            {data.alerts.length > 0 ? (
              <ul className="-mt-3 divide-y">
                {data.alerts.map((alert) => (
                  <li className="py-4" key={alert}>
                    {alert}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">No alerts right now</p>
            )}
          </Panel>
        </div>
      </div>
    </Page>
  );
}
