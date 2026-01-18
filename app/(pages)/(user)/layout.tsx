"use client";

import "../../globals.css";
import type { ReactNode } from "react";
import Header from "./_components/Header";
import Footer from "./_components/Footer";
import BottomNav from "./_components/BottomNav";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="min-h-screen flex flex-col">
          <Header />

          <main className="flex-1">
            {children}

            <BottomNav activeKey="search" />

            <Footer />
          </main>
        </div>
      </body>
    </html>
  );
}
