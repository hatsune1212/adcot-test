"use client";

import "../../globals.css";
import type { ReactNode } from "react";
import Footer from "./components/Footer";
import Header from "./components/Header";


// export const metadata: Metadata = {
//   title: "Admire come true",
//   description: "",
// };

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
