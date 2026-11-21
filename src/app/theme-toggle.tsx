"use client";

import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";

export default function AcademyThemeToggle() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  const toggle = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { window.localStorage.setItem("recruituss-theme", next); } catch {}
  };
  return <button type="button" onClick={toggle} aria-label="Toggle light and dark theme" title="Toggle light and dark theme" className="academy-global-theme-toggle fixed right-5 top-5 z-[100] grid h-11 w-11 place-items-center rounded-2xl border border-violet-200 bg-white/95 text-violet-700 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl">
    <span className="hidden dark:block"><Sun size={18}/></span>
    <span className="block dark:hidden"><Moon size={18}/></span>
  </button>;
}
