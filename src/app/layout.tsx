import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import ThemeToggle from "@/components/ThemeToggle";

const geistSans = Geist({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BMAD Method UI",
  description: "Visual dashboard for the BMAD methodology",
};

const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='light')return;document.documentElement.classList.add('dark')}catch(e){document.documentElement.classList.add('dark')}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={geistSans.className} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-[var(--color-bg-base)] text-[var(--color-text-primary)]">
        <ThemeToggle />
        {children}
      </body>
    </html>
  );
}
