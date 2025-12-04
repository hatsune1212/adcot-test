"use client";

import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";

// export const metadata: Metadata = {
//   title: "Admire come true",
//   description: "",
// };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja"
      data-lt-installed="true"
    >
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
