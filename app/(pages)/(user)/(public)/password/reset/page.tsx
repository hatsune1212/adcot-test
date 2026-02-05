"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function PasswordResetPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  const onSubmit = () => {
    if (!email) return;
    router.push(`/password/forget?email=${encodeURIComponent(email)}`);
  };

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content gap-6">
          <h1 className="text-xl font-bold text-center">パスワードの再設定</h1>

          <div className="card gap-6">
            <p className="text-s-medium leading-relaxed text-center font-gray-500">
              ご登録いただいたメールアドレス（ログインID）宛に
              パスワードリセットメールを送信します
            </p>

            <div className="field">
              <div className="header-row">
                <label className="text-m-bold">
                  メールアドレス / ログインID
                </label>
              </div>
              <input
                type="email"
                className="input w-full"
                placeholder="adcot@email.jp"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button
              className="button-primary text-m-bold w-full"
              onClick={onSubmit}
            >
              送信
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
