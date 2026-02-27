"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import CommonErrorModal from "@/components/common/modal/CommonErrorModal";
import CommonPWDone from "@/components/common/modal/CommonPWDone";

function PasswordForgetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isErrorOpen, setIsErrorOpen] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [isDoneOpen, setIsDoneOpen] = useState(false);

  const onSave = () => {
    const errors: string[] = [];

    if (!password || !confirm) {
      errors.push("パスワードを入力してください");
    }

    if (password && (password.length < 8 || password.length > 64)) {
      errors.push("パスワードは英字・数字・記号を含む8〜64桁で入力してください。");
    }

    if (password && confirm && password !== confirm) {
      errors.push("パスワードが一致しません");
    }

    if (errors.length > 0) {
      setErrorMessages(errors);
      setIsErrorOpen(true);
      return;
    }

    // TODO: パスワード更新API
    setIsDoneOpen(true);
  };

  const onGoLogin = () => {
    setIsDoneOpen(false);
    router.push("/login");
  };

  return (
    <>
      <div className="page-root">
        <div className="page-inner">
          <div className="page-content gap-6">
            <h1 className="text-xl font-bold text-center">
              パスワードの再設定
            </h1>

            <div className="card gap-6">
              <div className="text-sm">
                <div className="mb-2 text-m-bold">
                  メールアドレス / ログインID
                </div>
                <div className="text-m-medium font-gray-500 px-3">{email}</div>
              </div>

              <div className="field">
                <div className="header-row">
                  <label className="text-m-bold">パスワード</label>
                  <span className="tag-required">必須</span>
                </div>
                <div className="text-s-medium text-gray-600">
                  ※英字・数字・記号を含む8〜64桁
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="input w-full pr-10"
                    placeholder="8〜64桁で入力"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                  </button>
                </div>
              </div>

              <div className="field">
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    className="input w-full pr-10"
                    placeholder="もう一度入力してください"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    onClick={() => setShowConfirm((v) => !v)}
                  >
                    {showConfirm ? <Eye size={20} /> : <EyeOff size={20} />}
                  </button>
                </div>
              </div>

              <button
                className="button-primary text-m-bold w-full"
                onClick={onSave}
              >
                保存
              </button>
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

export default function PasswordForgetPage() {
  return (
    <Suspense fallback={<div className="text-center p-10">Loading...</div>}>
      <PasswordForgetForm />
    </Suspense>
  )
}