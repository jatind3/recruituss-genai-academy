import type { Metadata } from "next";
import "./globals.css";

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
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
