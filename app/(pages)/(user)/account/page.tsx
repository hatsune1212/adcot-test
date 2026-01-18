"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function CreateAccountPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [form, setForm] = useState({
    email: "",
    password: "",
    passwordConfirm: "",
    lastName: "",
    firstName: "",
    lastKana: "",
    firstKana: "",
    birthYear: "",
    birthMonth: "",
    birthDay: "",
    gender: "",
    phone: "",
    agreed: false,
  });

  const searchParams = useSearchParams();

  useEffect(() => {
    if (!searchParams) return;

    setForm((prev) => ({
      ...prev,
      email: searchParams.get("email") ?? "",
      lastName: searchParams.get("lastName") ?? "",
      firstName: searchParams.get("firstName") ?? "",
      lastKana: searchParams.get("lastKana") ?? "",
      firstKana: searchParams.get("firstKana") ?? "",
      birthYear: searchParams.get("birthYear") ?? "",
      birthMonth: searchParams.get("birthMonth") ?? "",
      birthDay: searchParams.get("birthDay") ?? "",
      gender: searchParams.get("gender") ?? "",
      phone: searchParams.get("phone") ?? "",
      agreed: false,

      // パスワードは必ず空
      password: "",
      passwordConfirm: "",
    }));
  }, [searchParams]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const goConfirm = () => {
    if (form.password !== form.passwordConfirm) {
      setErrorMessage("パスワードが一致していません。");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (
      !form.email ||
      !form.password ||
      !form.passwordConfirm ||
      !form.lastName ||
      !form.firstName ||
      !form.lastKana ||
      !form.firstKana ||
      !form.birthYear ||
      !form.birthMonth ||
      !form.birthDay ||
      !form.gender ||
      !form.phone
    ) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setErrorMessage("未入力の必須項目があります。すべて入力してください。");
      return;
    }

    if (!form.agreed) {
      setErrorMessage("利用規約を確認し、チェックを入れてください。");
      return;
    }

    setErrorMessage(null);

    const { password, passwordConfirm, agreed, ...sendData } = form;
    const params = new URLSearchParams(sendData as any).toString();
    router.push(`/account/confirm?${params}`);
  };

  const currentYear = new Date().getFullYear();

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-m-bold">会員情報の登録</h1>
            <div className="section-divider--tight" />
          </div>

          <div
            className="border border-gray-300 rounded-md bg-gray-100
                          flex items-center justify-center h-18 text-m-medium"
          >
            ロゴ/説明画像
          </div>

          {errorMessage && (
            <p className="text-[10px] text-red-600 font-medium">
              {errorMessage}
            </p>
          )}

          <div className="card">
            <div className="field">
              <div className="header-row">
                <label className="text-m-bold">
                  メールアドレス / ログインID
                </label>
                <span className="tag-required">必須</span>
              </div>
              <input
                name="email"
                value={form.email}
                onChange={handleChange}
                className="input"
                placeholder="例）abc@xxxxx.co.jp"
              />
            </div>

            <div className="field">
              <div className="header-row">
                <label className="text-m-bold">パスワード</label>
                <span className="tag-required">必須</span>
              </div>
              <p className="text-s-medium text-gray-600">
                ※入力可能文字：全角/半角英数字、記号
              </p>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                className="input"
                placeholder="8〜64桁で入力"
              />
              <input
                type="password"
                name="passwordConfirm"
                value={form.passwordConfirm}
                onChange={(e) => {
                  const value = e.target.value;

                  setForm((prev) => ({
                    ...prev,
                    passwordConfirm: value,
                  }));

                  if (value && value !== form.password) {
                    setPasswordError("同じパスワードを記入してください。");
                  } else {
                    setPasswordError(null);
                  }
                }}
                className="input"
                placeholder="もう一度入力してください"
              />

              {passwordError && (
                <p className="text-[11px] text-red-600 mt-1">{passwordError}</p>
              )}
            </div>

            <div className="field">
              <div className="header-row">
                <label className="text-m-bold">お名前</label>
                <span className="tag-required">必須</span>
              </div>

              <div className="definition-list  text-m-medium">
                <div className="definition-row items-center">
                  <span className="pl-3">姓</span>
                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    className="input"
                    placeholder="例）山田"
                  />
                </div>
                <div className="definition-row items-center">
                  <span className="pl-3">名</span>
                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    className="input"
                    placeholder="例）花子"
                  />
                </div>
                <div className="definition-row items-center">
                  <span className="pl-2">セイ</span>
                  <input
                    name="lastKana"
                    value={form.lastKana}
                    onChange={handleChange}
                    className="input"
                    placeholder="例）ヤマダ"
                  />
                </div>
                <div className="definition-row items-center">
                  <span className="pl-2">メイ</span>
                  <input
                    name="firstKana"
                    value={form.firstKana}
                    onChange={handleChange}
                    className="input"
                    placeholder="例）ハナコ"
                  />
                </div>
              </div>
            </div>

            <div className="field">
              <div className="header-row ">
                <label className="text-m-bold">生年月日</label>
                <span className="tag-required">必須</span>
              </div>

              <div className="flex items-center gap-2 text-m-medium">
                <select
                  name="birthYear"
                  value={form.birthYear}
                  onChange={handleChange}
                  className="input"
                >
                  <option value="">--</option>
                  {Array.from({ length: 127 }, (_, i) => {
                    const y = currentYear - i;
                    return <option key={y}>{y}</option>;
                  })}
                </select>
                年
                <select
                  name="birthMonth"
                  value={form.birthMonth}
                  onChange={handleChange}
                  className="input"
                >
                  <option value="">--</option>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1}>{i + 1}</option>
                  ))}
                </select>
                月
                <select
                  name="birthDay"
                  value={form.birthDay}
                  onChange={handleChange}
                  className="input"
                >
                  <option value="">--</option>
                  {Array.from({ length: 31 }, (_, i) => (
                    <option key={i + 1}>{i + 1}</option>
                  ))}
                </select>
                日
              </div>
            </div>

            <div className="field">
              <div className="header-row">
                <label className="text-m-bold">性別</label>
                <span className="tag-required">必須</span>
              </div>

              <div className="flex gap-6 text-m-medium">
                {["男性", "女性", "その他"].map((g) => (
                  <label key={g} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="gender"
                      value={g}
                      checked={form.gender === g}
                      onChange={handleChange}
                    />
                    {g}
                  </label>
                ))}
              </div>
            </div>

            <div className="field">
              <div className="header-row">
                <label className="text-m-bold">電話番号</label>
                <span className="tag-required">必須</span>
              </div>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="input"
                placeholder="例）09012345678"
              />
            </div>
          </div>

          <div className="card">
            <label className="flex items-center gap-2 text-m-medium">
              <input
                type="checkbox"
                name="agreed"
                checked={form.agreed}
                onChange={handleChange}
              />
              利用規約を確認しました
            </label>
          </div>

          <button className="button-primary w-full" onClick={goConfirm}>
            確認画面へ
          </button>
        </div>
      </div>
    </div>
  );
}
