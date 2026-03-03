 "use client";

import "../../../globals.css";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Header from "./_components/Header";
import Footer from "./_components/Footer";

export default function RootLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hideHeaderFooter = pathname.startsWith("/account");

  return (
    <div className="page-root min-h-screen flex flex-col">
      {!hideHeaderFooter && <Header />}
      <main className="flex-1">{children}</main>
      {!hideHeaderFooter && <Footer />}
    </div>
  );
}
