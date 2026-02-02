"use client";

import "../../../globals.css";
import type { ReactNode } from "react";
import Header from "./_components/Header";
import BottomNav from "./_components/BottomNav";
import Footer from "./_components/Footer";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="page-root min-h-screen flex flex-col">
          <Header />

          <main className="flex-1">{children}</main>
          <BottomNav activeKey="search" />

          <Footer />
        </div>
      </body>
    </html>
  );
}
