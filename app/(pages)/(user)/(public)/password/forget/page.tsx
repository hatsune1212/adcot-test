"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import { Eye, EyeOff } from "lucide-react";
import CommonErrorModal from "@/components/common/modal/CommonErrorModal";
import CommonPWDone from "@/components/common/modal/CommonPWDone";
import { resetUserPassword } from "@/actions/user/password";

export default function PasswordForgetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isErrorOpen, setIsErrorOpen] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [isDoneOpen, setIsDoneOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSave = async () => {
    const errors: string[] = [];

    if (!token) {
      errors.push("再設定リンクが無効です。");
    }

    if (!password || !confirm) {
      errors.push("パスワードを入力してください");
    }

    if (password && (password.length < 8 || password.length > 64)) {
      errors.push(
        "パスワードは英字・数字・記号を含む8〜64桁で入力してください。",
      );
    }

    if (password && confirm && password !== confirm) {
      errors.push("パスワードが一致しません");
    }

    if (errors.length > 0) {
      setErrorMessages(errors);
      setIsErrorOpen(true);
      return;
    }

    setLoading(true);
    const response = await resetUserPassword(token, password);
    setLoading(false);

    if (response.code === 200) {
      setIsDoneOpen(true);
      return;
    }

    setErrorMessages([response.message ?? "パスワードの更新に失敗しました。"]);
    setIsErrorOpen(true);
  };

  const onGoLogin = () => {
    setIsDoneOpen(false);
    router.push("/login");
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

            {/* パスワード再設定カード（アカウント作成 Step4 と同系統） */}
            <div className="card space-y-3 max-w-[360px] mx-auto">
              <div className="field">
                <div className="header-row justify-center flex-col gap-5 text-center">
                  <Image
                    src="/images/user/account-icon4.png"
                    alt=""
                    width={40}
                    height={40}
                    className="object-contain"
                  />
                  <label className="account-step-title">
                    パスワードの再設定
                  </label>
                </div>

                <div className="relative mt-2">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="input w-full pr-10"
                    placeholder="8〜64桁で入力"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="パスワード表示切替"
                  >
                    {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>

                <div className="relative mt-3">
                  <input
                    type={showConfirm ? "text" : "password"}
                    className="input w-full pr-10"
                    placeholder="もう一度入力してください"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label="パスワード確認表示切替"
                  >
                    {showConfirm ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>
                <div className="text-s-medium text-gray-600 mt-2 text-center">
                  ※英字・数字・記号を含む8〜64桁
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={onSave}
                    disabled={loading}
                    className="w-full py-3 rounded-[24px] border bg-[#008ACF] border-[#008ACF] text-white disabled:bg-gray-300 disabled:border-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
                  >
                    保存する
                  </button>
                </div>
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

      <CommonPWDone isOpen={isDoneOpen} onGoLogin={onGoLogin} />
    </>
  );
}
