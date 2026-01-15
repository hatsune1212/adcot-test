"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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

  // パスワードは常に空欄スタート
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  const handleSave = () => {
    // パスワード入力がある場合のみチェック
    if (password || passwordConfirm) {
      if (!password || !passwordConfirm) {
        alert("パスワードと確認を入力してください");
        return;
      }
      if (password !== passwordConfirm) {
        alert("パスワードが一致しません");
        return;
      }
    }

    // 本来はここで API
    console.log({
      id: ADMIN_ACCOUNT.id,
      isActive,
      name,
      email,
      password: password || undefined,
    });

    router.push("/admin/reservation_list");
  };

  return (
    <div className="page-content gap-6">
      <div className="list-title-row">
        <div className="icon-square" />
        <h2 className="list-title">アカウント情報</h2>
      </div>

      <div className="card gap-8 p-6">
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

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-m-medium">パスワード変更</div>
          <input
            type="password"
            className="input h-9"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-m-medium">パスワード確認</div>
          <input
            type="password"
            className="input h-9"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          className="button-secondary px-4"
          onClick={() => router.push("/admin/reservation_list")}
        >
          閉じる
        </button>
        <button className="button-primary px-5" onClick={handleSave}>
          保存
        </button>
      </div>
    </div>
  );
}
