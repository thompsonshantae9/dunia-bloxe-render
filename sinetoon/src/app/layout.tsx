import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SineToon Studio 3D — Film Animasi 88 Detik",
  description: "10.000 cerita animasi 3D, 100 profesi, 1000 rambut, dan 1000 latar untuk produksi film.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-[#0b0d17] text-slate-100 antialiased">{children}</body>
    </html>
  );
}
