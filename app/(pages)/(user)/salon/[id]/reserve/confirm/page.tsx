"use client";

import { useSearchParams, useRouter, useParams } from "next/navigation";
import { useState } from "react";

export default function ReserveConfirmPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { id: salonId } = useParams<{ id: string }>();

  const mainDate = searchParams.get("main")
    ? new Date(searchParams.get("main")!)
    : null;

  const setDate = searchParams.get("set")
    ? new Date(searchParams.get("set")!)
    : null;

  const formatDate = (d: Date) =>
    `${d.getMonth() + 1}月${d.getDate()}日（${
      "日月火水木金土"[d.getDay()]
    }） ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;

  const [customerName, setCustomerName] = useState("山田太郎");
  const [customerTel, setCustomerTel] = useState("09012345678");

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

          <button
            className="button-primary w-full"
            onClick={() =>
              router.push(`/salon/${salonId}/reserve/confirm/completion`)
            }
          >
            予約を完了する
          </button>

          {/* メインサービス */}
          <div className="card">
            <div className="text-m-bold text-center">メインサービスの予約</div>
            <div className="section-divider--tight" />

            <div className="definition">
              <div>
                <div className="label">サロン名</div>
                <div className="value">サロン名サロン名</div>
              </div>

              <div>
                <div className="label">サービス名</div>
                <div className="value">
                  サービス名サービス名
                  <br />
                  サービス名サービス名
                </div>
              </div>
              <div>
                <div className="label">予約日時</div>
                <div className="value">
                  {mainDate ? formatDate(mainDate) : "-"}
                </div>
              </div>
              <div>
                <div className="label">施術時間の目安</div>
                <div className="value">60分</div>
              </div>

              <div>
                <div className="label">サロンからの確認事項</div>
                <div className="value long">
                  予約時間前5分を過ぎた場合はキャンセルとなる場合があります。
                </div>
              </div>
            </div>
            <div className="section-divider--tight" />

            {/* セットサービス */}
            <div className="text-m-bold text-center">セットサービスの予約</div>
            <div className="definition">
              <div>
                <div className="label">サロン名</div>
                <div className="value">サロン名サロン名</div>
              </div>

              <div>
                <div className="label">サービス名</div>
                <div className="value">
                  サービス名サービス名
                  <br />
                  サービス名サービス名
                </div>
              </div>
              <div>
                <div className="label">予約日時</div>
                <div className="value">
                  {setDate ? formatDate(setDate) : "-"}
                </div>
              </div>
              <div>
                <div className="label">施術時間の目安</div>
                <div className="value">60分</div>
              </div>

              <div>
                <div className="label">サロンからの確認事項</div>
                <div className="value long">
                  予約時間前5分を過ぎた場合はキャンセルとなる場合があります。
                </div>
              </div>
            </div>
          </div>

          {/* 支払い */}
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
              <div>
                <div>ご予約者名</div>
                <div>
                  <input
                    className="input w-full"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="お名前を入力"
                  />
                </div>
              </div>

              <div>
                <div>連絡先電話番号</div>
                <div>
                  <input
                    className="input w-full"
                    value={customerTel}
                    onChange={(e) => setCustomerTel(e.target.value)}
                    placeholder="09012345678"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            className="button-primary w-full"
            onClick={() =>
              router.push(`/salon/${salonId}/reserve/confirm/completion`)
            }
          >
            予約を完了する
          </button>

          <button
            className="button-secondary w-full"
            onClick={() => {
              router.push(
                `/salon/${salonId}/reserve` +
                  `?main=${mainDate?.toISOString()}` +
                  `&set=${setDate?.toISOString()}` +
                  `&name=${encodeURIComponent(customerName)}` +
                  `&tel=${encodeURIComponent(customerTel)}`,
              );
            }}
          >
            入力内容を変更
          </button>
        </div>
      </div>
    </div>
  );
}
