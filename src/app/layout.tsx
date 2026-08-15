import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "SISA Unlearning Studio — Machine Unlearning untuk Kesehatan Digital Indonesia",
  description:
    "Prototipe interaktif metode SISA (Sharded, Isolated, Sliced, Aggregated) untuk machine unlearning pada model prediksi diabetes, memenuhi hak penghapusan data (right to erasure) sesuai UU PDP Pasal 35.",
  keywords: [
    "SISA",
    "machine unlearning",
    "UU PDP",
    "right to erasure",
    "diabetes prediction",
    "data privacy",
    "kesehatan digital",
  ],
  authors: [{ name: "SISA Unlearning Studio Research Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground relative overflow-x-hidden">
        {/* Animated background blobs */}
        <div className="absolute top-[10%] left-[-10%] h-[35vw] w-[35vw] rounded-full bg-[var(--blue-electric)]/10 blur-[100px] pointer-events-none animate-float-slow" />
        <div className="absolute top-[50%] right-[-10%] h-[40vw] w-[40vw] rounded-full bg-[var(--cyan-bright)]/8 blur-[120px] pointer-events-none animate-float-medium" />
        <div className="absolute bottom-[-10%] left-[20%] h-[35vw] w-[35vw] rounded-full bg-[var(--blue-indigo)]/8 blur-[110px] pointer-events-none animate-float-slow-reverse" />
        
        <Header />
        <main className="flex-1 relative z-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
