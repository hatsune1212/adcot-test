"use client";

import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function SalonLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      <h1 className="text-[20px] text-center text-gray-800 mb-5 mx-35">
        サロン ログイン
      </h1>

      <div className="space-y-5">
        <div className="field">
          <label className="field-label">メールアドレス / ログインID</label>
          <input className="input h-11 w-full" />
        </div>

        <div className="field">
          <label className="field-label">ログインパスワード</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className="input h-11 w-full pr-12"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <div className="pt-2 flex justify-center">
          <button
            className="square-button px-12 py-2.5 text-[13px] font-medium"
            onClick={() => router.push("../salon/reservation")}
          >
            ログイン
          </button>
        </div>

        <div className="pt-0 text-center text-[12px] text-gray-600">
          <a
            href="/salon/password/reset?type=salon"
            className="hover:underline"
          >
            ログインID・ログインパスワードをお忘れの方はこちら
          </a>
        </div>
      </div>
    </div>
  );
}
