"use client";

import { useParams, useRouter } from "next/navigation";
import BottomNav from "../../../../components/BottomNav";
import ReservationCalendar from "./components/ReservationCalendar";

export default function Pages() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <div className="flex flex-col items-center gap-2 pt-4 pb-2">
            <div className="flex items-center gap-13 text-m-medium text-gray-500">
              <span className="text-black font-bold">日時選択</span>
              <span>⇨</span>
              <span>確認</span>
              <span>⇨</span>
              <span>完了</span>
            </div>
          </div>

          <div className="text-m-bold text-center">メインメニューの予約</div>
          <section className="card">
            <div className="tag-list">
              <span className="tag">カット</span>
              <span className="tag">ヘアセット</span>
            </div>
            <div className="header-row">
              <div className="text-m-bold">
                サービス名 サービス名 サービス名 サービス名 サービス名
                サービス名 サービス名 サービス名
              </div>
            </div>
            <div className="header-row text-m-bold">¥4,500</div>
            <div className="section-divider--tight" />
            <ReservationCalendar />
          </section>

          <div className="text-m-bold text-center">セットメニューの予約</div>
          <section className="card">
            <div className="tag-list">
              <span className="tag">カット</span>
              <span className="tag">ヘアセット</span>
            </div>
            <div className="header-row">
              <div className="text-m-bold">
                サービス名 サービス名 サービス名 サービス名 サービス名
                サービス名 サービス名 サービス名
              </div>
            </div>
            <div className="header-row text-m-bold">
              <span>
                <span className="line-through">¥4,500</span> → 無料！
              </span>
            </div>
            <div className="section-divider--tight" />
            <ReservationCalendar />
          </section>
        </div>
      </div>

      <BottomNav activeKey="search" />
    </div>
  );
}
