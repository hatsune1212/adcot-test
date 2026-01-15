"use client";

import "./globals.css";
import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja" data-lt-installed="true">
      <body>
        <div className="min-h-screen grid grid-rows-[auto_1fr_auto]">
          <main className="min-h-full flex flex-col">{children}</main>
        </div>
      </body>
    </html>
  );
}
