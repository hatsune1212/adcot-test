"use client";

import "../../globals.css";
import type { ReactNode } from "react";
import Header from "./_components/Header";
import Footer from "./_components/Footer";
import Sidebar from "./_components/Sidebar";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="min-h-screen grid grid-rows-[auto_1fr_auto]">
          <Header />

          <div className="flex min-h-0">
            <Sidebar />
            <main className="flex-1 bg-gray-50 p-6">{children}</main>
          </div>

          <Footer />
        </div>
      </body>
    </html>
  );
}
