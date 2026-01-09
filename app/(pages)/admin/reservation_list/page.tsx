"use client";

import { useState } from "react";
import Link from "next/link";

const TABS = ["本日の予約", "先週の予約", "今週の予約", "来週の予約"] as const;

export default function ReservationListPage() {
  const [activeTab, setActiveTab] =
    useState<(typeof TABS)[number]>("本日の予約");

  return (
    <div className="page-content gap-6">
      <div className="page-tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            data-active={activeTab === tab || undefined}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="card gap-4">
        <div className="text-m-bold">詳細検索</div>

        <div className="search-grid">
          <div className="field">
            <label className="text-s-medium">予約ID</label>
            <input className="input" />
          </div>
          <div className="field">
            <label className="text-s-medium">顧客名</label>
            <input className="input" />
          </div>
          <div className="field">
            <label className="text-s-medium">予約日</label>
            <input className="input" type="date" />
          </div>
          <div className="field">
            <label className="text-s-medium">メニュー名</label>
            <input className="input" />
          </div>
          <button className="button-secondary h-[36px]">検索</button>
        </div>
      </div>

      <div className="list-title-row">
        <div className="icon-square" />
        <h2 className="list-title">予約一覧</h2>
      </div>

      <div className="card gap-0">
        <div
          className="grid text-s-medium text-gray-500 pb-2 border-b"
          style={{ gridTemplateColumns: "120px 2fr 1fr 240px 100px 80px" }}
        >
          <div>予約ID</div>
          <div>種別</div>
          <div>顧客名</div>
          <div>予約日時</div>
          <div>ステータス</div>
          <div />
        </div>

        {[1, 2, 3].map((i) => {
          const id = `R000000${i}`;

          return (
            <div
              key={id}
              className="grid items-center py-4 border-b last:border-b-0"
              style={{ gridTemplateColumns: "120px 2fr 1fr 240px 100px 80px" }}
            >
              <div className="text-m-medium">{id}</div>

              <div className="flex flex-col gap-1">
                <div className="text-s-medium text-gray-500">
                  メニュー名メニュー名
                </div>
                <div className="text-m-medium">
                  {i % 2 === 0 ? "セット予約" : "メイン予約"}
                </div>
              </div>

              <div className="text-m-medium">山田花子</div>

              <div className="flex items-center gap-4 text-m-medium">
                <span>2025年1月1日</span>
                <span className="text-s-medium text-gray-500">
                  09:00 〜 10:30
                </span>
              </div>

              <div className="status status-cancel">キャンセル</div>

              <Link href={`/admin/reservation_list/${id}`}>
                <button className="button-secondary button-xs">詳細</button>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
