import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type PageProps = {
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  description: string;
  title: string;
};

export function Page({ actions, children, className, description, title }: PageProps) {
  return (
    <main
      className={cn(
        "mx-auto w-full max-w-[1280px] px-5 py-8 duration-500 animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none md:px-10 md:py-10",
        className
      )}
    >
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] leading-tight tracking-[-0.03em] md:text-[40px]">{title}</h1>
          <p className="mt-1 text-muted-foreground">{description}</p>
        </div>
        {actions}
      </header>
      {children}
    </main>
  );
}
