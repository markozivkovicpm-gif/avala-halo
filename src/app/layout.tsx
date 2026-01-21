import type { Metadata } from "next";
import { Cinzel, Montserrat } from "next/font/google";
import "./globals.css";
import StarBackground from "@/components/ui/StarBackground";
import Header from "@/components/Header";
import { Providers } from "@/components/Providers";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Avala Halo | Cosmic Tarot & Photography",
  description: "Experience mystical tarot readings and ethereal photography in a cosmic realm.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cinzel.variable} ${montserrat.variable}`}>
      <body className="font-montserrat antialiased min-h-screen">
        <Providers>
          <StarBackground />
          <Header />
          <main className="relative z-10 pt-16">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
