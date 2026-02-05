"use client";

import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { adminLogin } from "@/app/actions/admin/action";

export default function SalonLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | undefined>();

  const login = async () => {
    setLoading(true);
    const response = await adminLogin(email, password);
    setLoading(false);
    if (response.code === 200) {
      router.push("../admin/reservation");
    } else if (response.message) {
      alert(response.message);
    } else {
      alert("ログインに失敗しました。\n時間が経ってから再度お試しください。");
    }
  };

  return (
    <div>
      <h1 className="text-[20px] text-center text-gray-800 mb-5 mx-35">
        管理者ログイン
      </h1>

      <div className="space-y-5">
        <div className="field">
          <label className="field-label">メールアドレス / ログインID</label>
          <input
            className="input h-11 w-full"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field-label">ログインパスワード</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className="input h-11 w-full pr-12"
              autoComplete="current-password"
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

        <div className="pt-2 flex justify-center">
          <button
            className="square-button px-12 py-2.5 text-[13px] font-medium"
            disabled={loading || email.length === 0 || password.length === 0}
            onClick={login}
          >
            ログイン
          </button>
        </div>

        <div className="pt-0 text-center text-[12px] text-gray-600">
          <a
            href="/admin/password/reset?type=admin"
            className="hover:underline"
          >
            ログインID・ログインパスワードをお忘れの方はこちら
          </a>
        </div>
      </div>
    </div>
  );
}
