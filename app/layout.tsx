import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QueueLess — Know before you go",
  description: "Community-powered wait-time estimates for everyday places."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
