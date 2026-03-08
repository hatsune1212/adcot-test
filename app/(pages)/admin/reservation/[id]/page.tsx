"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getReservationById } from "@/actions/admin/reservation";
import type { ReservationDetail } from "@/types/admin/reservation";

type Status = "キャンセル" | "予約確定" | "来店済";

function resolveStatus(
  r: { canceled: boolean; endAt: Date; startAt: Date },
  now: Date,
): Status {
  if (r.canceled) return "キャンセル";
  if (now < r.endAt) return "予約確定";
  return "来店済";
}

function statusLabel(status: Status, startAt: Date, now: Date): string {
  if (status === "キャンセル") return "キャンセル";
  if (status === "来店済") return "来店済";
  if (now < startAt) return "予約時間前";
  return "予約確定";
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[160px_1fr] gap-6 py-1.5 text-m-medium">
      <div className="text-gray-600">{label}</div>
      <div>{children}</div>
    </div>
  );
}

export default function ReservationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<ReservationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    const numId = id ? parseInt(id, 10) : NaN;
    if (Number.isNaN(numId)) {
      setError("予約が見つかりません。");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const response = await getReservationById(numId);
    setLoading(false);
    if (response.code === 404 || (response.code === 200 && !response.data)) {
      setError(response.message ?? "予約が見つかりません。");
      setData(null);
      return;
    }
    if (response.code !== 200) {
      setError(response.message ?? "予約詳細の取得に失敗しました。");
      setData(null);
      return;
    }
    setData(response.data);
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const now = new Date();

  if (loading) {
    return (
      <div className="page-content gap-4">
        <div className="card text-gray-500 text-m-medium">読み込み中…</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="page-content gap-4">
        <div className="card text-red-600 text-m-medium">
          {error ?? "予約が見つかりません。"}
        </div>
        <div className="flex justify-end">
          <button
            className="button-secondary px-4"
            onClick={() => router.back()}
          >
            閉じる
          </button>
        </div>
      </div>
    );
  }

  const status = resolveStatus(
    { canceled: data.canceled, endAt: data.endAt, startAt: data.startAt },
    now,
  );
  const statusDisplay = statusLabel(status, data.startAt, now);

  return (
    <div className="page-content gap-4">
      <div className="flex items-center justify-between">
        <div className="list-title-row">
          <div className="icon-square" />
          <h2 className="list-title">予約詳細</h2>
        </div>
        <div className="tag text-[11px] rounded-md border border-gray-300 bg-white px-5 py-2">
          {data.type}
        </div>
      </div>

      <div className="card">
        <section className="flex flex-col gap-4.5">
          <div className="icon-text-row">
            <div className="icon-square" />
            <div />
            <div className="text-m-bold">基本情報</div>
          </div>
          <div className="pl-10">
            <div className="definition-list gap-3">
              <Row label="ステータス">
                <span
                  className={
                    status === "キャンセル"
                      ? "text-red-500 font-medium"
                      : status === "来店済"
                        ? "text-gray-600"
                        : "text-m-medium"
                  }
                >
                  {statusDisplay}
                </span>
              </Row>
              <Row label="予約ID">{data.displayId}</Row>
              <Row label="顧客名">{data.customerName}</Row>
              <Row label="電話番号">{data.tel ?? "—"}</Row>
              <Row label="予約日時">
                {data.startAt.toLocaleDateString("ja-JP")}{" "}
                {data.startAt.toLocaleTimeString("ja-JP", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {" ～ "}
                {data.endAt.toLocaleTimeString("ja-JP", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Row>
            </div>
          </div>
        </section>

        <div className="section-divider--normal" />

        <section className="flex flex-col gap-4.5">
          <div className="flex items-center justify-between">
            <div className="icon-text-row">
              <div className="icon-square" />
              <div />
              <div className="text-m-bold">メイン予約メニュー</div>
            </div>
          </div>
          <div className="pl-10">
            <div className="definition-list gap-3">
              <Row label="サロン名">{data.mainMenu?.salonName ?? "—"}</Row>
              <Row label="住所">
                {data.mainMenu?.shopAddress ? (
                  <span>{data.mainMenu.shopAddress}</span>
                ) : (
                  "—"
                )}
              </Row>
              <Row label="予約メニュー">
                {data.mainMenu?.menuName ?? "—"}
              </Row>
              <Row label="施術時間目安">
                {data.mainMenu?.durationMin != null
                  ? `${data.mainMenu.durationMin}分`
                  : "—"}
              </Row>
              <Row label="メニュー金額">
                {data.mainMenu?.price != null
                  ? `¥${data.mainMenu.price.toLocaleString()}`
                  : "—"}
              </Row>
            </div>
          </div>
        </section>

        <div className="section-divider--normal" />

        <section className="flex flex-col gap-4.5">
          <div className="flex items-center justify-between">
            <div className="icon-text-row">
              <div className="icon-square" />
              <div />
              <div className="text-m-bold">セット予約メニュー</div>
            </div>
          </div>
          <div className="pl-10">
            <div className="definition-list gap-3">
              <Row label="サロン名">{data.setMenu?.salonName ?? "—"}</Row>
              <Row label="住所">
                {data.setMenu?.shopAddress ? (
                  <span>{data.setMenu.shopAddress}</span>
                ) : (
                  "—"
                )}
              </Row>
              <Row label="セットメニュー">
                {data.setMenu?.menuName ?? "—"}
              </Row>
              <Row label="施術時間目安">
                {data.setMenu?.durationMin != null
                  ? `${data.setMenu.durationMin}分`
                  : "—"}
              </Row>
              <Row label="メニュー金額">
                {data.setMenu?.price != null
                  ? `¥${data.setMenu.price.toLocaleString()}`
                  : "—"}
              </Row>
            </div>
          </div>
        </section>
      </div>
      <div className="flex justify-end">
        <button
          className="button-secondary px-4"
          onClick={() => router.back()}
        >
          閉じる
        </button>
      </div>
    </div>
  );
}
