"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import CommonErrorModal from "@/components/common/modal/CommonErrorModal";
import { sendUserEmailVerificationCode } from "@/actions/user/account";

export default function CreateAccountConfirmPage() {
  const params = useSearchParams();
  const router = useRouter();

  const email = params.get("email") ?? "";
  const lastName = params.get("lastName") ?? "";
  const firstName = params.get("firstName") ?? "";
  const lastKana = params.get("lastKana") ?? "";
  const firstKana = params.get("firstKana") ?? "";
  const birthYear = params.get("birthYear") ?? "";
  const birthMonth = params.get("birthMonth") ?? "";
  const birthDay = params.get("birthDay") ?? "";
  const gender = params.get("gender") ?? "";
  const phone = params.get("phone") ?? "";

  const [loading, setLoading] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [isErrorOpen, setIsErrorOpen] = useState(false);

  const query = new URLSearchParams({
    email,
    lastName,
    firstName,
    lastKana,
    firstKana,
    birthYear,
    birthMonth,
    birthDay,
    gender,
    phone,
  }).toString();

  const handleSendCode = async () => {
    if (!email) return;

    setLoading(true);
    const response = await sendUserEmailVerificationCode({ email });
    setLoading(false);

    if (response.code === 200) {
      router.push(`/account/confirm/authentication?${query}`);
    } else {
      setErrorMessages([
        response.message ??
          "認証コードの送信に失敗しました。時間をおいて再度お試しください。",
      ]);
      setIsErrorOpen(true);
    }
  };

  return (
    <>
      <div className="page-root min-h-screen bg-[#FFFCF5] flex flex-col">
        <div className="page-inner flex-1 flex flex-col pb-0">
          <div className="page-content account-create-page gap-6 flex-1 pb-28">
            <div className="rounded-md flex items-center justify-center h-18 text-m-medium">
              <Image
                src="/images/user/adcot_logo.png"
                alt="adcot ロゴ"
                width={200}
                height={40}
                className="object-contain"
              />
            </div>

            

            <div className="card space-y-2 max-w-[360px] mx-auto text-center">
              {/* 名前 */}
              <div className="field">
                <div className="header-row justify-center flex-col gap-5 text-center">
                  <Image
                    src="/images/user/account-icon6.png"
                    alt=""
                    width={40}
                    height={40}
                    className="object-contain"
                  />
                  <p className="text-m-medium">
                    {lastName} {firstName}（{lastKana}
                    {firstKana}）
                  </p>
                </div>
              </div>

              {/* 生年月日・性別（横並び・値のみ） */}
              <div className="field">
                <div className="flex justify-center items-center gap-3">
                  <p className="text-m-medium text-center">
                    {birthYear}年{birthMonth}月{birthDay}日
                  </p>
                  <p className="text-m-medium text-center">{gender}</p>
                </div>
              </div>

              {/* 電話番号 */}
              <div className="field">
                <p className="text-m-medium break-words">{phone}</p>
              </div>

              {/* メールアドレス */}
              <div className="field">
                <p className="text-m-medium break-words">{email}</p>
              </div>
            </div>

            <div className="gap-2 text-center max-w-[360px] mx-auto">
              <label className="account-step-title">
                こちらでアカウントを作成します<br></br>よろしいですか？
              </label>
              <p className="text-s-medium text-[#4E4E4E]">
                ご登録のメールアドレスに認証コードを送信します。
                <br />
                「adcot.co.jp」からの受信を許可してください。
              </p>
            </div>
          </div>
        </div>

        {/* 下部ボタンエリア（作成画面と同じスタイル） */}
        <div className="fixed inset-x-0 bottom-0">
          <div className="bg-white">
            <div className="max-w-lg mx-auto px-4 pt-4 pb-6">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => router.push(`/account?${query}`)}
                  className="flex-1 text-m-bold py-3 rounded-[24px] border border-[#008ACF] text-[#008ACF] bg-white"
                >
                  戻る
                </button>
                <button
                  type="button"
                  onClick={handleSendCode}
                  disabled={!email || loading}
                  className={`flex-1 text-m-bold py-3 rounded-[24px] border ${
                    email && !loading
                      ? "bg-[#008ACF] border-[#008ACF] text-white"
                      : "bg-gray-300 border-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  認証コードを送信
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CommonErrorModal
        isOpen={isErrorOpen}
        messages={errorMessages}
        onClose={() => setIsErrorOpen(false)}
      />
    </>
  );
}
