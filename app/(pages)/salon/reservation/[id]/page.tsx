"use client";

import { useParams, useSearchParams, useRouter } from "next/navigation";

type Status = "キャンセル" | "予約確定" | "来店済";

const resolveStatus = (
  r: {
    startAt: Date | null;
    durationMin: number;
    canceled: boolean;
  },
  now: Date,
): Status => {
  if (r.canceled) return "キャンセル";
  if (!r.startAt) return "予約確定";

  const endAt = new Date(r.startAt);
  endAt.setMinutes(endAt.getMinutes() + r.durationMin);

  if (now < endAt) return "予約確定";
  return "来店済";
};

export default function ReservationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const reservation = {
    id,
    type: searchParams.get("type") ?? "",
    customerName: searchParams.get("customerName") ?? "",
    menuName: searchParams.get("menuName") ?? "",
    startAt: searchParams.get("startAt")
      ? new Date(searchParams.get("startAt")!)
      : null,
    durationMin: Number(searchParams.get("durationMin") ?? 0),
    canceled: searchParams.get("canceled") === "true",
  };
  const loginSalonId = "SALON_A";

  const isMainForLoginSalon = reservation.type === "メイン予約";
  const isSetForLoginSalon = reservation.type === "セット予約";
  const reservationTypeLabel = isMainForLoginSalon
    ? "メイン予約"
    : isSetForLoginSalon
      ? "セット予約"
      : null;

  const status = resolveStatus(reservation, new Date());

  const canCancel =
    status === "予約確定" &&
    !reservation.canceled &&
    (isMainForLoginSalon || isSetForLoginSalon);

  return (
    <div className="page-content gap-4">
      <div className="flex items-center justify-between">
        <div className="list-title-row">
          <div className="icon-square" />
          <h2 className="list-title">予約詳細</h2>
        </div>

        {reservationTypeLabel && (
          <div className="tag text-[11px] rounded-md border border-gray-300 bg-white px-5 py-2">
            {reservationTypeLabel}
          </div>
        )}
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
                <span className="text-red-500 font-medium">予約時間前</span>
              </Row>
              <Row label="予約ID">{id}</Row>
              <Row label="顧客名">{reservation.customerName}</Row>
              <Row label="電話番号">08012345678</Row>
              <Row label="予約日時">
                {reservation.startAt && (
                  <>
                    {reservation.startAt.toLocaleDateString("ja-JP")}{" "}
                    {reservation.startAt.toLocaleTimeString("ja-JP", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    {" ～ "}
                    {new Date(
                      reservation.startAt.getTime() +
                        reservation.durationMin * 60 * 1000,
                    ).toLocaleTimeString("ja-JP", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </>
                )}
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
                {" "}
                注文キャンセル{" "}
              </div>
            )}
          </div>
          <div className="pl-10">
            <div className="definition-list gap-3">
              <Row label="サロン名">サロン名</Row>
              <Row label="住所">
                東京都渋谷区道玄坂1-1-1 マークシティ17F
                <br />
                <span className="text-s-medium text-gray-500">
                  渋谷駅 徒歩15分 / 明治神宮前駅 徒歩10分
                </span>
              </Row>
              <Row label="予約メニュー">
                {isMainForLoginSalon ? reservation.menuName : "—"}
              </Row>
              <Row label="施術時間目安">90分</Row>
              <Row label="メニュー金額">¥4,500</Row>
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
                {" "}
                注文キャンセル{" "}
              </div>
            )}
          </div>

          <div className="pl-10">
            <div className="definition-list gap-3">
              <Row label="サロン名">サロン名サロン名</Row>

              <Row label="住所">
                東京都渋谷区道玄坂1-1-1 マークシティ17F
                <br />
                <span className="text-s-medium text-gray-500">
                  渋谷駅 徒歩15分 / 明治神宮前駅 徒歩10分
                </span>
              </Row>

              <Row label="セットメニュー">
                {isSetForLoginSalon ? reservation.menuName : "—"}
              </Row>
              <Row label="施術時間目安">90分</Row>
              <Row label="メニュー金額">¥4,500</Row>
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
