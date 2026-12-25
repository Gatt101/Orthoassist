"use client";

import { MoonIcon, SunIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

// The script in app/layout.tsx applies the saved theme before paint, so the class on <html> is the state.
function toggleTheme() {
  const root = document.documentElement;
  const mode = root.classList.toggle("dark") ? "dark" : "light";
  root.style.colorScheme = mode;
  window.localStorage.setItem("orthoassist-theme", mode);
}

export function ThemeToggle() {
  return (
    <Button aria-label="Switch between light and dark" onClick={toggleTheme} size="icon" type="button" variant="ghost">
      <MoonIcon className="[html.dark_&]:hidden" />
      <SunIcon className="hidden [html.dark_&]:block" />
    </Button>
  );
}
