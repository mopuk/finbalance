import type { Metadata } from "next";
import { Layout } from "@/src/widgets/layout";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";


const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "FinBalance — Управление личными финансами и накоплениями",
  description:
    "Минималистичный сервис для точного учета бюджета, расчета сложных процентов и моделирования личного капитала.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ru"
      className={cn("h-full antialiased", "font-sans", geist.variable)}
    >
      <body className="min-h-full flex flex-col">
        <Layout>{children}</Layout>
      </body>
    </html>
  );
}
