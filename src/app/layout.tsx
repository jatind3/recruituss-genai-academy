import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RecruitUSS GenAI Academy",
  description: "Master the future of AI. Learn deeply. Build intelligently."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
