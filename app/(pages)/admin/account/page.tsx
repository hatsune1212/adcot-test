"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

const ADMIN_ACCOUNT = {
  id: "M0000001",
  isActive: true,
  name: "山田太郎",
  email: "admin@adcot.jp",
};

export default function AdminAccountPage() {
  const router = useRouter();

  const [isActive, setIsActive] = useState(ADMIN_ACCOUNT.isActive);
  const [name, setName] = useState(ADMIN_ACCOUNT.name);
  const [email, setEmail] = useState(ADMIN_ACCOUNT.email);

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  const handleSave = () => {
    if (passwordError) return;

    if (password || passwordConfirm) {
      if (!password || !passwordConfirm) return;
    }

    console.log({
      id: ADMIN_ACCOUNT.id,
      isActive,
      name,
      email,
      password: password || undefined,
    });

    router.push("/admin/reservation");
  };

  return (
    <div className="page-content gap-6">
      <div className="list-title-row">
        <div className="icon-square" />
        <h2 className="list-title">アカウント情報</h2>
      </div>

      <div className="card gap-8 p-8">
        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-m-medium">管理者ID</div>
          <div className="text-m-medium">{ADMIN_ACCOUNT.id}</div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-m-medium">アカウント有効化</div>
          <div className="flex gap-6 text-m-medium">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={isActive}
                onChange={() => setIsActive(true)}
              />
              有効
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={!isActive}
                onChange={() => setIsActive(false)}
              />
              無効
            </label>
          </div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-m-medium">氏名</div>
          <input
            className="input h-9"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-m-medium">メールアドレス / ログインID</div>
          <input
            className="input h-9"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* パスワード変更 */}
        <div className="grid grid-cols-[200px_minmax(400px,1fr)] items-center">
          <div className="text-m-medium">パスワード変更</div>

          <div className="relative w-full">
            <input
              type={showPassword ? "text" : "password"}
              className="input h-9 pr-10 w-full"
              value={password}
              onChange={(e) => {
                const v = e.target.value;
                setPassword(v);

                if (passwordConfirm && v !== passwordConfirm) {
                  setPasswordError("パスワードが一致しません");
                } else {
                  setPasswordError("");
                }
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>
        </div>

        {/* パスワード確認 */}
        <div className="grid grid-cols-[200px_minmax(400px,1fr)] items-center">
          <div className="text-m-medium">パスワード確認</div>

          <div className="relative w-full">
            <input
              type={showPasswordConfirm ? "text" : "password"}
              className="input h-9 pr-10 w-full"
              value={passwordConfirm}
              onChange={(e) => {
                const v = e.target.value;
                setPasswordConfirm(v);

                if (password && password !== v) {
                  setPasswordError("パスワードが一致しません");
                } else {
                  setPasswordError("");
                }
              }}
            />
            <button
              type="button"
              onClick={() => setShowPasswordConfirm((v) => !v)}
              className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
            >
              {showPasswordConfirm ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>
          <div className="mt-1 h-5 text-s-medium text-red-500 col-start-2">
            {passwordError}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          className="button-secondary px-4"
          onClick={() => router.push("/admin/reservation")}
        >
          閉じる
        </button>

        <button
          className={`button-primary px-5 ${
            passwordError ? "opacity-50 cursor-not-allowed" : ""
          }`}
          onClick={handleSave}
          disabled={Boolean(passwordError)}
        >
          保存
        </button>
      </div>
    </div>
  );
}
