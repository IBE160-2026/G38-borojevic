import type { Metadata, Viewport } from "next";
import "./globals.css";

import {
  MODERN_BROWSER_CHECK,
  OldBrowserNotice,
} from "@/components/layout/OldBrowserNotice";

export const metadata: Metadata = {
  title: "Felleklar",
  description:
    "Kurs, quiz og felthjelper for deg som skal felle et tre i hagen.",
};

// The phone keyboard shrinks the layout, so the sticky saw-off strip stays
// visible while a field is focused (UX-DR34).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the check below adds an attribute to <html>
    // before React hydrates, on purpose.
    <html lang="nb" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODERN_BROWSER_CHECK }} />
      </head>
      <body className="min-h-full flex flex-col">
        <OldBrowserNotice />
        {children}
      </body>
    </html>
  );
}
