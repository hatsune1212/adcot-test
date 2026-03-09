import { Suspense } from "react";
import "./globals.css";
import styles from "./layout.module.css";

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className={styles.body}>
        <Suspense fallback={<div className="text-center p-10">Loading...</div>}>
          {children}
        </Suspense>
      </body>
    </html>
  );
}
