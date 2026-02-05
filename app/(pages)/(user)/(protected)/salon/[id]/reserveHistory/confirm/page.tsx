"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { MOCK_SHOPS } from "../../../../_components/mockShops";
import { MOCK_MENUS } from "../../../../_components/mockMenus";
import Link from "next/link";

const pad2 = (n: number) => String(n).padStart(2, "0");

const formatDateTimeJP = (date: Date) =>
  `${pad2(date.getMonth() + 1)}月${pad2(date.getDate())}日（月） ${pad2(
    date.getHours(),
  )}:${pad2(date.getMinutes())}`;

export default function Page() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const salonId = Number(id);

  const shop = MOCK_SHOPS.find((s: any) => Number(s.id) === salonId);
  const menus = MOCK_MENUS.filter((m: any) => Number(m.shopId) === salonId);

  const mainMenu = menus[0];
  const setMenu = menus[1];

  const mainReservedAt = new Date("2025-12-15T09:00:00");
  const setReservedAt = new Date("2025-12-15T09:30:00");

  const [canceled, setCanceled] = useState(false);

  const handleReserveSame = () => {
    const params = new URLSearchParams({
      menuId: String(mainMenu?.id),
    });
    if (setMenu) params.set("setMenuId", String(setMenu.id));

    router.push(`/salon/${salonId}/reserve?${params.toString()}`);
  };

  const handleCancel = () => {
    setCanceled(true);
    router.push(`/salon/${salonId}/reserveHistory`);
  };

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <div className="card">
            <div className="section-title text-center">
              メインサービスの予約
            </div>

            <div className="definition">
              <div className="text-m-medium">
                <div>ご来店済みです</div>
              </div>

              <div>
                <div>サロン名</div>
                <div>{shop?.salonName}</div>
              </div>

              <div>
                <div>サービス名</div>
                <div>{mainMenu?.title}</div>
              </div>

              <div>
                <div>予約日時</div>
                <div>12月15日（月）09:00</div>
              </div>

              <div>
                <div>施術時間の目安</div>
                <div>{mainMenu?.time ?? 60}分</div>
              </div>
            </div>

            <div className="section-divider--tight" />

            <div className="section-title text-center">
              セットサービスの予約
            </div>

            <div className="definition">
              <div className="text-m-medium">
                <div>ご来店前です</div>
              </div>

              <div>
                <div>サロン名</div>
                <div>{shop?.salonName}</div>
              </div>

              <div>
                <div>サービス名</div>
                <div>{setMenu?.title}</div>
              </div>

              <div>
                <div>予約日時</div>
                <div>12月15日（月）09:30</div>
              </div>

              <div>
                <div>施術時間の目安</div>
                <div>{setMenu?.time ?? 90}分</div>
              </div>
            </div>
            <div className="action-row">
              <button
                type="button"
                className="square-button flex-1"
                onClick={() => handleReserveSame()}
              >
                同じ内容で予約
              </button>
            </div>
          </div>

          <div className="card">
            <div className="definition">
              <div className="is-bold">
                <div className="label">お支払い予定金額</div>
                <div className="value">¥4,500</div>
              </div>
            </div>

            <div className="definition">
              <div className="text-s-medium text-gray-600 px-2">
                ※1 注意事項XXXX
                <br />
                ※2 注意事項XXXX
              </div>
              <div>
                <div className="label">お支払い方法</div>
                <div className="value">現地支払い</div>
              </div>
              <div className="text-s-medium text-gray-600 px-2">
                ※注意事項XXXX
              </div>
            </div>
            <div className="definition">
              <div className="is-bold">
                <div>お客様情報</div>
                <div />
              </div>

              <div>
                <div>ご予約者指名</div>
                <div>山田太郎</div>
              </div>

              <div>
                <div>連絡先電話番号</div>
                <div>09012345678</div>
              </div>

              <div className="is-bold">
                <div>サロンからの確認事項</div>
                <div />
              </div>

              <div>
                <div className="text-s-medium text-gray-600 px-2">
                  ※1 面積文など
                  <br />
                  ※2 面積文など
                  <br />
                  ※3 面積文など
                  <br />
                  ※4 面積文など
                </div>
              </div>
            </div>
            <div className="action-row">
              <button className="button-secondary action-main">
                キャンセル
              </button>
            </div>
          </div>
          <div className="action-row">
            <Link
              href={`/salon/${salonId}/reserveHistory`}
              className="action-main"
            >
              <button className="button-primary w-full">戻る</button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
