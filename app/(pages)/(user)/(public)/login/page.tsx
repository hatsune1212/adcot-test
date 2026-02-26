"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import CommonErrorModal from "@/components/common/modal/CommonErrorModal";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [isErrorOpen, setIsErrorOpen] = useState(false);

  const onLogin = () => {
    const errors: string[] = [];

    if (!email) {
      errors.push("メールアドレスを入力してください。");
    }

    if (!password) {
      errors.push("パスワードを入力してください。");
    }

    if (errors.length > 0) {
      setErrorMessages(errors);
      setIsErrorOpen(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // 本来はここでログインAPI
    router.push("/salon");
  };

  return (
    <>
      <div className="page-root min-h-screen bg-[#FFFCF5]">
        <div className="page-inner">
          <div className="page-content gap-5">
            <div className="card gap-6">
              <div className="field">
                <div className="header-row">
                  <label className="text-m-bold">
                    メールアドレス / ログインID
                  </label>
                  <span className="tag-required">必須</span>
                </div>
                <input
                  type="text"
                  className="input w-full"
                  placeholder="例）abc@xxxxx.co.jp"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="field">
                <div className="header-row">
                  <label className="text-m-bold">パスワード</label>
                  <span className="tag-required">必須</span>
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
                    aria-label="パスワード表示切替"
                  >
                    {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                  </button>
                </div>
              </div>
            </div>

            <button
              className="button-primary text-m-bold w-full"
              onClick={onLogin}
            >
              ログイン
            </button>

            <Link href="/password/reset">
              <div className="text-center text-m-medium underline cursor-pointer">
                パスワードをお忘れの方はこちらから
              </div>
            </Link>

            <Link href="/account">
              <div className="card gap-4 text-center mt-10">
                <div className="text-m-bold">
                  adcot アカウントをお持ちでない方
                </div>
                <button className="button-secondary w-full text-m-bold">
                  新規会員登録
                </button>
              </div>
            </Link>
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
