"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import CommonToast from "@/components/common/toast/CommonToast";

type Menu = {
  id: string;
  name: string;
  period: string;
  createdAt: string;
};

export default function MenuListPage() {
  const [page, setPage] = useState(1);

  const PAGE_SIZE = 30;
  const TOTAL_PAGES = 4;

  const allMenus: Menu[] = Array.from(
    { length: PAGE_SIZE * TOTAL_PAGES },
    (_, i) => ({
      id: `M${String(i + 1).padStart(4, "0")}`,
      name: `メニュー名${i + 1}`,
      period: "2025/01/01〜2025/12/31",
      createdAt: "2025/01/01",
    }),
  );

  const menus = useMemo(
    () => allMenus.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [page],
  );

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("toast");
    if (!raw) return;

    const { message } = JSON.parse(raw);
    setToastMessage(message);

    sessionStorage.removeItem("toast");
  }, []);

  useEffect(() => {
    if (!showToast) return;
    const t = setTimeout(() => setShowToast(false), 3000);
    return () => clearTimeout(t);
  }, [showToast]);

  return (
    <>
      {toastMessage && (
        <CommonToast
          message={toastMessage}
          onClose={() => setToastMessage(null)}
        />
      )}
      <div className="page-content gap-5">
        <div className="flex items-center justify-between">
          <div className="list-title-row">
            <div className="icon-square" />
            <h2 className="list-title">メニュー一覧</h2>
          </div>

          <Link
            href="./menu/register"
            className="tag text-[11px] rounded-md border border-gray-300 bg-white px-5 py-2"
          >
            新規メニュー登録
          </Link>
        </div>

        <div className="card">
          <div
            className="grid items-center px-5 py-1 text-s-medium text-gray-500"
            style={{ gridTemplateColumns: "140px 1fr 260px 160px 96px" }}
          >
            <div>メニューID</div>
            <div>メニュー名</div>
            <div className="text-center">掲載期間</div>
            <div className="text-center">作成日</div>
            <div />
          </div>

          <div className="section-divider--tight" />

          {menus.map((menu) => (
            <div
              key={menu.id}
              className="grid items-center px-6 py-2 hover:bg-gray-50"
              style={{ gridTemplateColumns: "140px 1fr 260px 160px 96px" }}
            >
              <div className="text-m-medium">{menu.id}</div>

              <div className="text-m-medium truncate">{menu.name}</div>

              <div className="text-m-medium text-center">{menu.period}</div>

              <div className="text-m-medium text-center">{menu.createdAt}</div>

              <div className="flex justify-end">
                <Link
                  href={`./menu/register?id=${menu.id}&name=${encodeURIComponent(
                    menu.name,
                  )}`}
                >
                  <button className="button-secondary button-xs px-3">
                    詳細
                  </button>
                </Link>
              </div>
            </div>
          ))}

          {menus.length === 0 && (
            <div className="py-8 text-center text-gray-400">
              メニューが登録されていません
            </div>
          )}
        </div>

        <div className="flex justify-center gap-2">
          {[1, 2, 3, 4].map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 border rounded text-[12px] ${
                page === p ? "font-bold border-gray-900" : "text-gray-600"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
