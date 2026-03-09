import { Suspense } from "react";
import "./globals.css";
import styles from "./layout.module.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className={styles.body}>
        <Suspense>{children}</Suspense>
      </body>
    </html>
  );
}
