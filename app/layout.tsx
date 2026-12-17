import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bloc Compartido",
  description: "Notas sincronizadas entre dispositivos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}