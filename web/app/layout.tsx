import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Felleklar",
  description:
    "Kurs, quiz og felthjelper for deg som skal felle et tre i hagen.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="nb" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
