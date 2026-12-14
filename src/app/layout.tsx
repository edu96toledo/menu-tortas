import type { Metadata } from "next";
import { Barlow_Condensed, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const displayFont = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const sansFont = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Pastelería Casera — Catálogo de Tortas Artesanales",
  description:
    "Tortas hechas a mano, con tus sabores favoritos y a tu medida. Torta Amor, Italiana, Tiramisú, Selva Negra, Panqueque Naranja y Chocolate. Pedidos por WhatsApp.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${displayFont.variable} ${sansFont.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen overflow-x-hidden bg-[#111111] font-sans text-white selection:bg-white/25 selection:text-white">
        {children}
      </body>
    </html>
  );
}
