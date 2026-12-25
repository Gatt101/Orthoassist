import type { ReactNode } from "react";

import type { AppRole } from "@/lib/constants";

import { AppSidebar } from "./Sidebar";

type DashboardShellProps = {
  children: ReactNode;
  role: AppRole;
};

export function DashboardShell({ children, role }: DashboardShellProps) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background text-foreground lg:flex-row">
      <AppSidebar role={role} />
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}
