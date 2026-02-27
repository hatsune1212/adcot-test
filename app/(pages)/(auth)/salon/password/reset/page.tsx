"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { requestSalonPasswordReset } from "@/actions/salon/password";

function PasswordResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = searchParams.get("type") ?? "salon";
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email) {
      alert("メールアドレスを入力してください。");
      return;
    }

    setLoading(true);
    const response = await requestSalonPasswordReset(email);
    setLoading(false);

    if (response.code !== 200) {
      alert(response.message ?? "送信に失敗しました。");
      return;
    }

    const token = response.data?.token;
    if (token) {
      router.push(`/salon/password/forget?token=${token}&type=${type}`);
    } else {
      alert("パスワード再設定リンクを送信しました。");
    }
  };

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
          <input
            className="input h-11 w-full"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="pt-2 flex justify-center">
          <button
            className="square-button px-12 py-2.5 text-[13px] font-medium"
            disabled={loading || email.length === 0}
            onClick={onSubmit}
          >
            送信
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PasswordResetPage() {
  return (
    // prob change the fallback
    <Suspense fallback={<div className="text-center p-10">Loading...</div>}>
      <PasswordResetForm />
    </Suspense>
  )
}