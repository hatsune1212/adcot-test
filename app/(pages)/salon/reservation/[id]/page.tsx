"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getSalonReservationDetail } from "@/actions/salon/reservation";
import type { SalonReservationDetail } from "@/actions/salon/types";

type Status = "キャンセル" | "予約確定" | "来店済";

const formatReservationId = (id: number) => `R${String(id).padStart(6, "0")}`;

const resolveStatus = (reservation: SalonReservationDetail, now: Date): Status => {
  if (reservation.status === "canceled" || reservation.status === "no_show") {
    return "キャンセル";
  }

  const endAt = new Date(reservation.endAt);
  if (reservation.status === "completed" || now >= endAt) {
    return "来店済";
  }

  return "予約確定";
};

export default function ReservationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [reservation, setReservation] = useState<SalonReservationDetail | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const reservationId = Number(id);
    if (!Number.isInteger(reservationId) || reservationId <= 0) {
      setLoading(false);
      return;
    }

    const getData = async () => {
      setLoading(true);
      const response = await getSalonReservationDetail(reservationId);
      setLoading(false);

      if (response.code !== 200 || !response.data) {
        alert(response.message ?? "予約詳細の取得に失敗しました。");
        return;
      }

      setReservation(response.data);
    };

    getData();
  }, [id]);

  const status = useMemo(() => {
    if (!reservation) return "予約確定" as Status;
    return resolveStatus(reservation, new Date());
  }, [reservation]);

  const canCancel = status === "予約確定";

  if (loading) {
    return <div className="page-content">読み込み中...</div>;
  }

  if (!reservation) {
    return (
      <div className="page-content gap-4">
        <div className="card">予約情報が見つかりません。</div>
        <div className="flex justify-end">
          <button className="button-secondary px-4" onClick={() => router.back()}>
            閉じる
          </button>
        </div>
      </div>
    );
  }

  const startAt = new Date(reservation.startAt);
  const endAt = new Date(reservation.endAt);
  const isMainForLoginSalon = reservation.type === "メイン予約";
  const isSetForLoginSalon = reservation.type === "セット予約";

  return (
    <div className="page-content gap-4">
      <div className="flex items-center justify-between">
        <div className="list-title-row">
          <div className="icon-square" />
          <h2 className="list-title">予約詳細</h2>
        </div>

        <div className="tag text-[11px] rounded-md border border-gray-300 bg-white px-5 py-2">
          {reservation.type}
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
                <span className="text-red-500 font-medium">{status}</span>
              </Row>
              <Row label="予約ID">{formatReservationId(reservation.id)}</Row>
              <Row label="顧客名">{reservation.customerName}</Row>
              <Row label="電話番号">{reservation.customerTel ?? "—"}</Row>
              <Row label="予約日時">
                {startAt.toLocaleDateString("ja-JP")} {" "}
                {startAt.toLocaleTimeString("ja-JP", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {" ～ "}
                {endAt.toLocaleTimeString("ja-JP", {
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

            {isMainForLoginSalon && canCancel && (
              <div className="tag text-[11px] text-red-600 border border-red-300 bg-red-50 px-3 py-1">
                注文キャンセル
              </div>
            )}
          </div>
          <div className="pl-10">
            <div className="definition-list gap-3">
              <Row label="サロン名">{reservation.mainMenu.salonName}</Row>
              <Row label="住所">{reservation.mainMenu.address}</Row>
              <Row label="予約メニュー">{reservation.mainMenu.menuName}</Row>
              <Row label="施術時間目安">
                {reservation.mainMenu.durationMin != null
                  ? `${reservation.mainMenu.durationMin}分`
                  : "—"}
              </Row>
              <Row label="メニュー金額">
                {reservation.mainMenu.price != null
                  ? `¥${reservation.mainMenu.price.toLocaleString("ja-JP")}`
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

            {isSetForLoginSalon && canCancel && (
              <div className="tag text-[11px] text-red-600 border border-red-300 bg-red-50 px-3 py-1">
                注文キャンセル
              </div>
            )}
          </div>

          <div className="pl-10">
            <div className="definition-list gap-3">
              <Row label="サロン名">{reservation.setMenu.salonName}</Row>
              <Row label="住所">{reservation.setMenu.address}</Row>
              <Row label="セットメニュー">{reservation.setMenu.menuName}</Row>
              <Row label="施術時間目安">
                {reservation.setMenu.durationMin != null
                  ? `${reservation.setMenu.durationMin}分`
                  : "—"}
              </Row>
              <Row label="メニュー金額">
                {reservation.setMenu.price != null
                  ? `¥${reservation.setMenu.price.toLocaleString("ja-JP")}`
                  : "—"}
              </Row>
            </div>
          </div>
        </section>
      </div>
      <div className="flex justify-end">
        <button className="button-secondary px-4" onClick={() => router.back()}>
          閉じる
        </button>
      </div>
    </div>
  );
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
