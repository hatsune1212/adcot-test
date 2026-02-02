"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function AuthenticationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleNext = () => {
    if (!code) {
      setErrorMessage("認証コードを入力してください。");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // 本来はここで認証コード検証API

    setErrorMessage(null);

    // (user)/login へ遷移
    router.push("/login");
  };

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content gap-4">
          {/* タイトル */}
          <div className="flex flex-col gap-1.5">
            <h1 className="text-m-bold">認証コード確認</h1>
          </div>

          {/* 説明枠 */}
          <div className="card">
            <p className="text-m-medium text-center">
              以下のメールアドレスに認証コードを送信しました。
              <br />
              認証コードを入力して「次へ」へおすすみください。
            </p>

            <div className="mt-2 text-m-bold">メールアドレス / ログインID</div>
            <div className="text-m-medium font-bold px-4">{email}</div>

            <div className="field mt-3">
              <label className="text-m-bold">認証コード</label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="input"
                placeholder="認証コードを入力"
              />
            </div>

            <button
              type="button"
              className="button-secondary mt-2"
              onClick={() => {
                // 再送処理（ダミー）
                alert("認証コードを再送信しました(未設定)");
              }}
            >
              認証コードを再送信
            </button>
          </div>

          {/* エラー */}
          {errorMessage && (
            <p className="text-[11px] text-red-600">{errorMessage}</p>
          )}

          {/* 次へ */}
          <button className="button-primary w-full" onClick={handleNext}>
            次へ
          </button>
        </div>
      </div>
    </div>
  );
}
