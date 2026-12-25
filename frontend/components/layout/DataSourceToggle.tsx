"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import {
  DATA_MODE_QUERY_PARAM,
  resolveDataSourceMode,
  type DataSourceMode,
} from "@/lib/data/mode";

function nextHref(
  pathname: string,
  currentParams: URLSearchParams,
  mode: DataSourceMode
): string {
  const params = new URLSearchParams(currentParams.toString());
  params.set(DATA_MODE_QUERY_PARAM, mode);
  const serialized = params.toString();
  return serialized ? `${pathname}?${serialized}` : pathname;
}

export function DataSourceToggle() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentMode = resolveDataSourceMode(searchParams.get(DATA_MODE_QUERY_PARAM));

  const onChangeMode = (mode: DataSourceMode) => {
    if (mode === currentMode) {
      return;
    }
    const href = nextHref(pathname, searchParams, mode);
    startTransition(() => {
      router.replace(href, { scroll: false });
    });
  };

  return (
    <div aria-label="Data source" className="inline-flex rounded-lg bg-secondary p-1" role="group">
      {(["mock", "api"] as const).map((mode) => (
        <button
          aria-pressed={currentMode === mode}
          className="h-8 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          disabled={isPending}
          key={mode}
          onClick={() => onChangeMode(mode)}
          type="button"
        >
          {mode === "mock" ? "Mock" : "Live"}
        </button>
      ))}
    </div>
  );
}
