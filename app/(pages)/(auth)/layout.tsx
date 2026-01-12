import "../../globals.css";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="min-h-screen flex flex-col bg-white">
          <header
            style={{
              height: 56,
              borderBottom: "1px solid #e5e7eb",
              background: "#ffffff",
            }}
          >
            <div
              style={{
                height: "100%",
                padding: "0 32px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: 140,
                  height: 36,
                  background: "#9ca3af",
                  color: "#fff",
                  fontSize: 12,
                  borderRadius: 4,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                LOGO
              </div>
            </div>
          </header>

          <main className="flex-1 flex items-center justify-center">
            {children}
          </main>

          <footer
            style={{
              background: "#f9fafb",
              borderTop: "2px solid #e5e7eb",
            }}
          >
            <div
              style={{
                padding: "20px 32px",
                display: "flex",
                flexDirection: "column",
                gap: 0,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  gap: 80,
                  fontSize: 13,
                  color: "#4b5563",
                }}
              >
                <a
                  href="#"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  利用規約
                </a>
                <a
                  href="#"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  プライバシーポリシー
                </a>
                <a
                  href="#"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  お問い合わせ
                </a>
              </div>

              <div>
                <div
                  style={{
                    width: 140,
                    height: 36,
                    background: "#9ca3af",
                    color: "#fff",
                    fontSize: 12,
                    borderRadius: 4,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  LOGO
                </div>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
