"use client";

import { useAuth } from "@clerk/nextjs";
import * as Dialog from "@radix-ui/react-dialog";
import {
  FileText,
  House,
  LayoutDashboard,
  type LucideIcon,
  Menu,
  MessageSquare,
  Settings,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { DataSourceToggle } from "@/components/layout/DataSourceToggle";
import { HeaderUserButton } from "@/components/layout/HeaderUserButton";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Button } from "@/components/ui/button";
import type { AppRole } from "@/lib/constants";
import { DATA_MODE_QUERY_PARAM } from "@/lib/data/mode";

type SidebarProps = {
  role: AppRole;
};

type ChatSessionSummary = {
  chat_id: string;
  title: string;
};

type NavItem = { href: string; icon: LucideIcon; label: string };

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api";

const links: NavItem[] = [
  { href: "/dashboard/doctor", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/doctor/patients", icon: Users, label: "Patients" },
  { href: "/dashboard/doctor/reports", icon: FileText, label: "Reports" },
  { href: "/dashboard/doctor/chat", icon: MessageSquare, label: "Chat" },
  { href: "/dashboard/doctor/settings", icon: Settings, label: "Settings" },
];

const chatBaseHref = "/dashboard/doctor/chat";

const linkClassName =
  "flex h-10 items-center gap-3 rounded-lg px-3 text-[15px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-secondary aria-[current=page]:text-foreground";

function Brand() {
  return (
    <Link
      className="flex items-center gap-2 rounded-lg text-lg font-semibold tracking-[-0.01em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      href="/"
      translate="no"
    >
      <Image alt="" height={32} src="/ortho_icon_s.png" width={32} />
      OrthoAssist
    </Link>
  );
}

export function AppSidebar({ role }: SidebarProps) {
  const { getToken } = useAuth();
  const [open, setOpen] = useState(false);
  const [chatSessions, setChatSessions] = useState<ChatSessionSummary[]>([]);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeChatId = searchParams.get("chat_id");
  const activeDataMode = searchParams.get(DATA_MODE_QUERY_PARAM);

  const withDataMode = (href: string) => {
    if (!activeDataMode) {
      return href;
    }
    const [path, query = ""] = href.split("?");
    const params = new URLSearchParams(query);
    params.set(DATA_MODE_QUERY_PARAM, activeDataMode);
    const serialized = params.toString();
    return serialized ? `${path}?${serialized}` : path;
  };

  useEffect(() => {
    const loadSessions = async () => {
      try {
        const token = await getToken();
        if (!token) return;
        const response = await fetch(`${API_BASE_URL}/chat/sessions`, {
          cache: "no-store",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          return;
        }
        const payload = (await response.json()) as ChatSessionSummary[];
        setChatSessions(Array.isArray(payload) ? payload.slice(0, 8) : []);
      } catch {
        // Ignore sidebar session fetch errors.
      }
    };

    void loadSessions();
    const shouldPoll = pathname.includes("/chat");
    if (!shouldPoll) {
      return;
    }

    const interval = setInterval(() => {
      void loadSessions();
    }, 3000);

    return () => {
      clearInterval(interval);
    };
  }, [activeChatId, getToken, pathname]);

  const nav = (
    <>
      <nav aria-label="Main" className="mt-8 grid gap-1">
        {links.map(({ href, icon: Icon, label }) => {
          // Chat keeps its session in the URL and state, so opening it needs a full page load.
          const Anchor = href === chatBaseHref ? "a" : Link;
          return (
            <Anchor
              aria-current={pathname === href ? "page" : undefined}
              className={`group ${linkClassName}`}
              href={withDataMode(href)}
              key={href}
              onClick={() => setOpen(false)}
            >
              <Icon className="size-[18px] shrink-0 group-aria-[current=page]:text-machine" strokeWidth={1.5} />
              {label}
            </Anchor>
          );
        })}
      </nav>

      {pathname.includes("/chat") && chatSessions.length > 0 ? (
        <div className="mt-8 flex min-h-0 flex-col">
          <h2 className="px-3 text-sm text-muted-foreground">Recent chats</h2>
          <div className="mt-2 grid gap-1 overflow-y-auto">
            {chatSessions.map((session) => (
              <a
                aria-current={activeChatId === session.chat_id ? "page" : undefined}
                className={linkClassName}
                href={withDataMode(`${chatBaseHref}?chat_id=${encodeURIComponent(session.chat_id)}`)}
                key={session.chat_id}
              >
                <span className="truncate">{session.title || "Untitled chat"}</span>
              </a>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-auto grid gap-4 pt-8">
        <Link className={linkClassName} href="/">
          <House className="size-[18px] shrink-0" strokeWidth={1.5} />
          Back to home
        </Link>
        <div className="flex items-center justify-between gap-3 px-3 text-[15px]">
          <span className="text-muted-foreground">Data</span>
          <DataSourceToggle />
        </div>
        <div className="flex items-center gap-3 border-t px-3 pt-4 text-[15px]">
          <HeaderUserButton />
          <span className="flex-1 capitalize">{role}</span>
          <ThemeToggle />
        </div>
      </div>
    </>
  );

  // The sidebar stays in the dark reading room in both themes, like the landing page navigation.
  return (
    <>
      <aside className="dark hidden w-60 shrink-0 flex-col overflow-y-auto border-r bg-background px-3 py-5 text-foreground lg:flex">
        <div className="px-3">
          <Brand />
        </div>
        {nav}
      </aside>

      <Dialog.Root onOpenChange={setOpen} open={open}>
        <div className="dark flex h-16 shrink-0 items-center gap-1 border-b bg-background px-3 text-foreground lg:hidden">
          {/* Radix generates an id here that differs between server and client. */}
          <Dialog.Trigger aria-controls={undefined} asChild>
            <Button aria-label="Open menu" className="size-11" size="icon" variant="ghost">
              <Menu className="!size-5" strokeWidth={1.5} />
            </Button>
          </Dialog.Trigger>
          <Brand />
          <div className="ml-auto">
            <DataSourceToggle />
          </div>
        </div>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <Dialog.Content
            aria-describedby={undefined}
            className="dark fixed inset-y-0 left-0 z-50 flex w-72 flex-col overflow-y-auto border-r bg-background px-3 py-4 text-foreground outline-none duration-300 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left motion-reduce:animate-none"
          >
            <Dialog.Title className="sr-only">Menu</Dialog.Title>
            <div className="flex items-center justify-between pl-3">
              <Brand />
              <Dialog.Close asChild>
                <Button aria-label="Close menu" className="size-11" size="icon" variant="ghost">
                  <X className="!size-5" strokeWidth={1.5} />
                </Button>
              </Dialog.Close>
            </div>
            {nav}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
