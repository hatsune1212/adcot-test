"use client";

import { useRouter } from "next/navigation";

export default function ReserveCompletionPage() {
  const router = useRouter();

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
          <div className="card items-center gap-3 text-center">
            <div className="text-m-bold">
              メインサロン名メインサロン名
              <br />
              &amp;
              <br />
              セットサロン名セットサロン名
            </div>
          </div>

          <div className="text-center p-5">
            <div className="text-m-bold">ご予約ありがとうございました</div>
            <div className="text-m-medium text-gray-600">
              ご来店をお待ちしております
            </div>
          </div>

          <button
            className="button-secondary w-full"
            onClick={() => router.push("../../reserveHistory")}
          >
            予約を確認する
          </button>

          <div className="text-s-medium">予約確認メールの送信のお知らせ</div>
          <div className="text-s-medium text-gray-600">
            お客様の会員ID（メールアドレス）に 予約確認メールを送信しました。
          </div>
        </div>
      </div>
    </div>
  );
}
