"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import { requestUserPasswordReset } from "@/actions/user/password";

export default function PasswordResetPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email) {
      alert("メールアドレスを入力してください。");
      return;
    }

    setLoading(true);
    const response = await requestUserPasswordReset(email);
    setLoading(false);

    if (response.code !== 200) {
      alert(response.message ?? "送信に失敗しました。");
      return;
    }

    const token = response.data?.token;
    if (token) {
      router.push(`/password/forget?token=${token}`);
    } else {
      alert("パスワード再設定用のリンクを送信しました。");
    }
  };

  return (
    <>
      <div className="page-root min-h-screen bg-[#FFFCF5] flex flex-col">
        <div className="page-inner flex-1 flex flex-col pb-0">
          <div className="page-content account-create-page gap-10 flex-1 pb-28">
            {/* ロゴ */}
            <div className="rounded-md flex items-center justify-center h-18 text-m-medium">
              <Image
                src="/images/user/adcot_logo.png"
                alt="adcot ロゴ"
                width={200}
                height={40}
                className="object-contain"
              />
            </div>

            {/* パスワード再設定（メール入力）カード */}
            <div className="card space-y-3 max-w-[360px] mx-auto">
              <div className="field">
                <div className="header-row justify-center flex-col gap-5 text-center">
                  <Image
                    src="/images/user/account-icon3.png"
                    alt=""
                    width={40}
                    height={40}
                    className="object-contain"
                  />
                  <label className="account-step-title">
                    パスワードを忘れた場合
                  </label>
                </div>
                <p className="text-center text-[#4E4E4E] font-normal text-[13px]">
                  ご登録いただいたメールアドレス（ログインID）宛に
                  パスワードリセットメールを送信します
                </p>

                <div className="mt-4">
                  <input
                    type="email"
                    className="input w-full"
                    placeholder="例）abc@xxxxx.co.jp"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    onClick={onSubmit}
                    disabled={!email || loading}
                    className={`w-full text-m-bold py-3 rounded-[24px] border ${
                      email && !loading
                        ? "bg-[#008ACF] border-[#008ACF] text-white"
                        : "bg-gray-300 border-gray-300 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    リセットメールを送信する
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
