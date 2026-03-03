"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import CommonErrorModal from "@/components/common/modal/CommonErrorModal";
import CommonToast from "@/components/common/toast/CommonToast";
import {
  sendUserEmailVerificationCode,
  verifyUserEmailAndCreateAccount,
} from "@/actions/user/account";
import type { CreateUserWithCodePayload } from "@/types/user/account";

const mapGenderLabelToEnum = (
  label: string,
): CreateUserWithCodePayload["gender"] => {
  switch (label) {
    case "男性":
      return "man";
    case "女性":
      return "woman";
    case "その他":
    default:
      return "other";
  }
};

export default function AuthenticationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const lastName = searchParams.get("lastName") ?? "";
  const firstName = searchParams.get("firstName") ?? "";
  const lastKana = searchParams.get("lastKana") ?? "";
  const firstKana = searchParams.get("firstKana") ?? "";
  const birthYear = searchParams.get("birthYear") ?? "";
  const birthMonth = searchParams.get("birthMonth") ?? "";
  const birthDay = searchParams.get("birthDay") ?? "";
  const gender = searchParams.get("gender") ?? "";
  const phone = searchParams.get("phone") ?? "";

  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [isErrorOpen, setIsErrorOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("account_temp_password");
      if (stored) {
        setPassword(stored);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleNext = async () => {
    const errors: string[] = [];

    if (!code) {
      errors.push("認証コードを入力してください。");
    }

    if (!email) {
      errors.push("メールアドレス情報が取得できません。最初からやり直してください。");
    }

    if (!password) {
      errors.push("パスワード情報が取得できません。最初からやり直してください。");
    }

    if (errors.length > 0) {
      setErrorMessages(errors);
      setIsErrorOpen(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const payload: CreateUserWithCodePayload = {
      email,
      code,
      password,
      lastName,
      firstName,
      lastKana,
      firstKana,
      birthYear,
      birthMonth,
      birthDay,
      gender: mapGenderLabelToEnum(gender),
      phone,
    };

    setLoading(true);
    const response = await verifyUserEmailAndCreateAccount(payload);
    setLoading(false);

    if (response.code === 200) {
      router.push("/login");
    } else {
      setErrorMessages([
        response.message ??
          "アカウントの作成に失敗しました。時間をおいて再度お試しください。",
      ]);
      setIsErrorOpen(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleResend = async () => {
    if (!email) return;

    const response = await sendUserEmailVerificationCode({ email });

    if (response.code === 200) {
      setToastMessage("認証コードを再送信しました。");

      setTimeout(() => {
        setToastMessage(null);
      }, 3000);
    } else {
      setErrorMessages([
        response.message ??
          "認証コードの再送信に失敗しました。時間をおいて再度お試しください。",
      ]);
      setIsErrorOpen(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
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

            {/* 認証コード入力カード（Step3 と同系統デザイン） */}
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
                    認証コード確認
                  </label>
                </div>
                <p className="text-center text-[#4E4E4E] font-normal text-[13px]">
                {email}に送信された認証コードを入力してください
                </p>
                <div className="mt-4">
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="input w-full tracking-[0.2em]"
                    placeholder="認証コードを入力"
                  />
                </div>

                <button
                  type="button"
                  className="w-full mt-3 text-[#008ACF]"
                  onClick={handleResend}
                >
                  認証コードを再度送信する
                </button>
              </div>
            </div>

          </div>
        </div>
        {/* 下部ボタンエリア（confirm と同様のスタイル） */}
        <div className="fixed inset-x-0 bottom-0">
          <div className="bg-white">
            <div className="max-w-lg mx-auto px-4 pt-4 pb-6">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex-1 text-m-bold py-3 rounded-[24px] border border-[#008ACF] text-[#008ACF] bg-white"
                >
                  戻る
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={loading}
                  className={`flex-1 text-m-bold py-3 rounded-[24px] border ${
                    loading
                      ? "bg-gray-300 border-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-[#008ACF] border-[#008ACF] text-white"
                  }`}
                >
                  次へ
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

      {toastMessage && (
        <CommonToast
          message={toastMessage}
          onClose={() => setToastMessage(null)}
        />
      )}
    </>
  );
}
