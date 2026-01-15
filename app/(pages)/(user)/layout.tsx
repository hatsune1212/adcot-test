"use client";

import type { ReactNode } from "react";
import Footer from "./_components/Footer";
import Header from "./_components/Header";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja" data-lt-installed="true">
      <body>
        <div className="min-h-screen grid grid-rows-[auto_1fr_auto]">
          <Header />
          <main className="min-h-full flex flex-col">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
