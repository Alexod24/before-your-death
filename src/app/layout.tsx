import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Before-Your-Death (BYD) | Collect Moments, Not Just Days",
  description:
    "La plataforma definitiva para construir, trackear y compartir las cosas que harás antes de morir. Desde una tarde de pizza hasta el fin del mundo.",
  openGraph: {
    title: "Before-Your-Death (BYD) — Make Life Count",
    description: "Crea tu Bucket List interactiva. Experiencias cotidianas y hazañas épicas.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen bg-[#08090d] text-zinc-100 antialiased selection:bg-[#D2FF00] selection:text-black font-sans">
        {children}
      </body>
    </html>
  );
}
