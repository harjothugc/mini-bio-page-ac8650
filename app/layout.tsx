import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini Bio Page",
  description:
    "Create a simple public link-in-bio page by choosing a username and adding your links.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}