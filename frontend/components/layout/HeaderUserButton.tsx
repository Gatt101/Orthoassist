"use client";

import dynamic from "next/dynamic";

const UserButton = dynamic(
  () => import("@clerk/nextjs").then((mod) => mod.UserButton),
  {
    loading: () => (
      <div
        aria-hidden
        className="h-8 w-8 rounded-full bg-secondary"
      />
    ),
    ssr: false,
  }
);

export function HeaderUserButton() {
  return <UserButton afterSignOutUrl="/" />;
}
