import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Financial Coaching for Youth",
  description: "Understand your cash flow, build a realistic budget, and create a financial plan you can follow.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="bg-[#071aff]">
      <body className="antialiased">{children}</body>
    </html>
  );
}
