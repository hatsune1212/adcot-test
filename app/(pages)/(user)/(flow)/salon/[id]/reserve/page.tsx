"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import ReservationCalendar from "./components/ReservationCalendar";
import { useSearchParams } from "next/navigation";


export default function Pages() {
  const router = useRouter();
  const params = useParams();
  const { id: salonId } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const mainParam = searchParams.get("main");
  const setParam = searchParams.get("set");
  const [mainDate, setMainDate] = useState<Date | null>(
    mainParam ? new Date(mainParam) : null,
  );
  const [setDate, setSetDate] = useState<Date | null>(
    setParam ? new Date(setParam) : null,
  );
  const [customerName] = useState("山田太郎");
  const [customerTel] = useState("09012345678");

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
            <ReservationCalendar
              selectedDate={mainDate}
              onSelect={(date) => {
                setMainDate(date);
                setSetDate(null);
              }}
            />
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

            {mainDate && (
              <ReservationCalendar
                selectedDate={setDate}
                onSelect={(date) => {
                  setSetDate(date);
                  if (date) {
                    router.push(
                      `/salon/${salonId}/reserve/confirm` +
                        `?main=${mainDate.toISOString()}` +
                        `&set=${date.toISOString()}` +
                        `&name=${encodeURIComponent(customerName)}` +
                        `&tel=${encodeURIComponent(customerTel)}`,
                    );
                  }
                }}
                baseDate={mainDate}
                durationMinutes={90}
              />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
