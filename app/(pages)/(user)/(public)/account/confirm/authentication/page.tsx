"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import CommonErrorModal from "@/components/common/modal/CommonErrorModal";
import CommonToast from "@/components/common/toast/CommonToast";

function AuthenticationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");

  const [code, setCode] = useState("");
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [isErrorOpen, setIsErrorOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleNext = () => {
    const errors: string[] = [];

    if (!code) {
      errors.push("認証コードを入力してください。");
    }

    if (errors.length > 0) {
      setErrorMessages(errors);
      setIsErrorOpen(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    router.push("/login");
  };

  const handleResend = () => {
    // 実際は再送API
    setToastMessage("認証コードを再送信しました。");

    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  return (
    <>
      <div className="page-root">
        <div className="page-inner">
          <div className="page-content">
            <h1 className="text-m-bold">認証コード確認</h1>
            <div className="section-divider--tight" />

            <div className="card space-y-2">
              <p className="text-s-medium text-center font-gray-600">
                以下のメールアドレスに認証コードを送信しました。
                <br />
                認証コードを入力して「次へ」へおすすみください。
              </p>

              <div className="field">
                <p className="text-m-bold">メールアドレス / ログインID</p>
                <p className="text-m-medium px-4">{email}</p>
              </div>

              <div className="field">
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
                onClick={handleResend}
              >
                認証コードを再送信
              </button>
            </div>

            <button className="button-primary w-full" onClick={handleNext}>
              次へ
            </button>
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

export default function AuthenticationPage() {
  return (
    <Suspense fallback={<div className="text-center p-10">Loading...</div>}>
      <AuthenticationForm />
    </Suspense>
  )
}