"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Suspense, useState } from "react";
import CommonPWDone from "@/components/common/modal/CommonPWDone";
import { resetSalonPassword } from "@/actions/salon/password";

function PasswordSettingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = searchParams.get("type") ?? "salon";
  const token = searchParams.get("token") ?? "";

  const backToLogin = type === "admin" ? "/admin/login" : "/salon/login";
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [openDone, setOpenDone] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!token) {
      alert("再設定リンクが無効です。");
      return;
    }

    if (!password || !confirm) {
      alert("パスワードを入力してください。");
      return;
    }

    if (password !== confirm) {
      alert("パスワードが一致しません。");
      return;
    }

    setLoading(true);
    const response = await resetSalonPassword(token, password);
    setLoading(false);

    if (response.code === 200) {
      setOpenDone(true);
      return;
    }

    alert(response.message ?? "パスワード更新に失敗しました。");
  };

  return (
    <div>
      <h1 className="text-[20px] text-center text-gray-800 mb-5 mx-35">
        パスワード設定
      </h1>

      <div className="space-y-5">
        <div className="field">
          <label className="field-label">パスワード</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="8〜64桁の英字、数字、記号を含むパスワード"
              className="input h-11 w-full pr-12"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>
        </div>

        <div className="field ">
          <label className="field-label">パスワード確認</label>
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              placeholder="再入力してください"
              className="input h-11 w-full pr-12"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showConfirm ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>
        </div>

        <p className="text-[11px] text-gray-600 leading-5">
          利用可能な記号は以下となります
          <br />! " # $ % & ( ) * + , - . / : ; &lt; = &gt; ? @ [ \ ] ^ _ ` ~
        </p>

        <div className="pt-0 flex justify-center">
          <button
            className="square-button px-12 py-2.5 text-[13px] font-medium"
            disabled={loading}
            onClick={onSubmit}
          >
            確定
          </button>
        </div>
        <CommonPWDone
          isOpen={openDone}
          onGoLogin={() => router.push(backToLogin)}
        />
      </div>
    </div>
  );
}

export default function PasswordSettingPage() {
  return (
    // prob change the fallback
    <Suspense fallback={<div className="text-center p-10">Loading...</div>}>
      <PasswordSettingForm />
    </Suspense>
  )
}
