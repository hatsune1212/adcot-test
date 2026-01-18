"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function PasswordResetPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = searchParams.get("type") ?? "salon";

  return (
    <div>
      <h1 className="text-[20px] text-center text-gray-800 mb-5 mx-35">
        パスワード再発行
      </h1>

      <p className="text-[12px] leading-6 text-center text-gray-600 mb-10">
        【パスワードをお忘れの方】
        <br />
        ログインIDとして登録されているメールアドレスを入力し、「送信」ボタンをクリックしてください。
        <br />
        パスワード再設定用のリンクをお送りします。リンクの有効期限は1時間です。
      </p>

      <div className="space-y-4">
        <div className="field">
          <label className="field-label">ログインID / メールアドレス</label>
          <input className="input h-11 w-full" />
        </div>
        <div className="pt-2 flex justify-center">
          <button
            className="square-button px-12 py-2.5 text-[13px] font-medium"
            onClick={() => router.push(`/salon/password/forget?type=${type}`)} //送信：遷移なし(今は設計上あり)
          >
            送信
          </button>
        </div>
      </div>
    </div>
  );
}
