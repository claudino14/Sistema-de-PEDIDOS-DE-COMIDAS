import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "FoodFlow | Sistema de pedidos de comida",
  description: "Sistema responsivo de pedidos de comida com autenticação, CRUD, relatórios CSV, modo escuro e múltiplos idiomas.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
