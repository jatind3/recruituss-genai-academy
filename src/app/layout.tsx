import type { Metadata } from "next";
import "./globals.css";
import AcademyThemeToggle from "./theme-toggle";

export const metadata: Metadata = {
  title: "RecruitUSS GenAI Academy",
  description: "Master the future of AI. Learn deeply. Build intelligently."
};

const themeBoot = `try {
  var saved = localStorage.getItem("recruituss-theme") || "light";
  document.documentElement.dataset.theme = saved === "dark" ? "dark" : "light";
} catch (e) {
  document.documentElement.dataset.theme = "light";
}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeBoot }} /></head><body>{children}<AcademyThemeToggle /></body></html>;
}
