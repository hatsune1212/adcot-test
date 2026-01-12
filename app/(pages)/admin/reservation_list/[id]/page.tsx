"use client";

import { useParams, useRouter } from "next/navigation";

export default function ReservationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  return (
    <div className="page-content gap-4">
      <div className="flex items-center justify-between">
        <div className="list-title-row">
          <div className="icon-square" />
          <h2 className="list-title">予約詳細</h2>
        </div>

        <div className="tag text-[11px] rounded-md border border-gray-300 bg-white px-5 py-2">
          メイン予約
        </div>
      </div>

      <div className="card">
        <section className="flex flex-col gap-4">
          <div className="icon-text-row">
            <div className="icon-square" />
            <div />
            <div className="text-m-bold">基本情報</div>
          </div>
          <div className="pl-6">
            <div className="definition-list gap-3">
              <Row label="サロン名">サロン名</Row>
              <Row label="ステータス">
                <span className="text-red-500 font-medium">予約時間前</span>
              </Row>
              <Row label="予約ID">{id}</Row>
              <Row label="顧客名">山田花子</Row>
              <Row label="電話番号">08012345678</Row>
              <Row label="予約日時">2025年1月1日 09:00 ～ 10:30</Row>
            </div>
          </div>
        </section>

        <div className="section-divider--normal" />

        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="icon-text-row">
              <div className="icon-square" />
              <div />
              <div className="text-m-bold">メイン予約メニュー</div>
            </div>

            <button className="button-secondary button-xs">
              注文キャンセル
            </button>
          </div>
          <div className="pl-6">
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
                サービス名 サービス名 サービス名 サービス名
              </Row>
              <Row label="施術時間目安">90分</Row>
              <Row label="メニュー金額">¥4,500</Row>
            </div>
          </div>
        </section>

        <div className="section-divider--normal" />

        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="icon-text-row">
              <div className="icon-square" />
              <div />
              <div className="text-m-bold">セット予約メニュー</div>
            </div>

            <button className="button-secondary button-xs">
              注文キャンセル
            </button>
          </div>

          <div className="pl-6">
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
                サービス名 サービス名 サービス名 サービス名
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
