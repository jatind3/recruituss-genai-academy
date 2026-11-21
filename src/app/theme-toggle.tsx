"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";

export default function AcademyThemeToggle() {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.dataset.theme === "dark"); }, []);
  if (pathname === "/") return null;
  const toggle = () => {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { window.localStorage.setItem("recruituss-theme", next); } catch {}
    setDark(next === "dark");
  };
  return <button type="button" onClick={toggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title={dark ? "Switch to light mode" : "Switch to dark mode"} className="academy-global-theme-toggle fixed right-5 top-5 z-[100] grid h-11 w-11 place-items-center rounded-2xl border border-violet-200 bg-white/95 text-violet-700 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl">
    {dark ? <Sun size={18}/> : <Moon size={18}/>}
  </button>;
}
