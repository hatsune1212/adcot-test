"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function CreateAccountPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentYear = new Date().getFullYear();
  const defaultYear = currentYear - 20;

  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    email: "",
    password: "",
    passwordConfirm: "",
    lastName: "",
    firstName: "",
    lastKana: "",
    firstKana: "",
    birthYear: String(defaultYear),
    birthMonth: "",
    birthDay: "",
    gender: "",
    phone: "",
    agreed: false,
  });

  useEffect(() => {
    if (!searchParams) return;

    setForm((prev) => ({
      ...prev,
      email: searchParams.get("email") ?? "",
      lastName: searchParams.get("lastName") ?? "",
      firstName: searchParams.get("firstName") ?? "",
      lastKana: searchParams.get("lastKana") ?? "",
      firstKana: searchParams.get("firstKana") ?? "",
      birthYear: searchParams.get("birthYear") ?? String(defaultYear),
      birthMonth: searchParams.get("birthMonth") ?? "",
      birthDay: searchParams.get("birthDay") ?? "",
      gender: searchParams.get("gender") ?? "",
      phone: searchParams.get("phone") ?? "",
      password: "",
      passwordConfirm: "",
      agreed: false,
    }));
  }, [searchParams, defaultYear]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const daysInMonth = useMemo(() => {
    if (!form.birthYear || !form.birthMonth) return 31;
    return new Date(
      Number(form.birthYear),
      Number(form.birthMonth),
      0,
    ).getDate();
  }, [form.birthYear, form.birthMonth]);

  /* パスワードチェック */
  const validatePassword = (v: string) =>
    /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{8,64}$/.test(v);

  const goConfirm = () => {
    if (!validatePassword(form.password)) {
      setErrorMessage(
        "パスワードは英字・数字・記号を含む8〜64桁で入力してください。",
      );
      return;
    }
    if (form.password !== form.passwordConfirm) {
      setErrorMessage("パスワードが一致していません。");
      return;
    }
    if (
      !form.email ||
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
      setErrorMessage("未入力の必須項目があります。");
      return;
    }
    if (!form.agreed) {
      setErrorMessage("利用規約を確認してください。");
      return;
    }

    const { password, passwordConfirm, agreed, ...sendData } = form;
    router.push(`/account/confirm?${new URLSearchParams(sendData as any)}`);
  };

  const canSubmit =
    form.email &&
    form.password &&
    form.passwordConfirm &&
    form.lastName &&
    form.firstName &&
    form.lastKana &&
    form.firstKana &&
    form.birthYear &&
    form.birthMonth &&
    form.birthDay &&
    form.gender &&
    form.phone &&
    form.agreed &&
    validatePassword(form.password) &&
    form.password === form.passwordConfirm;

  const handleConfirmClick = () => {
    if (
      !form.email ||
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
      setErrorMessage("未入力の必須項目があります。");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!validatePassword(form.password)) {
      setErrorMessage(
        "パスワードは英字・数字・記号を含む8〜64桁で入力してください。",
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (form.password !== form.passwordConfirm) {
      setErrorMessage("パスワードが一致していません。");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!form.agreed) {
      setErrorMessage("利用規約に同意してください。");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setErrorMessage(null);

    const { password, passwordConfirm, agreed, ...sendData } = form;
    router.push(`/account/confirm?${new URLSearchParams(sendData as any)}`);
  };

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <h1 className="text-m-bold">会員情報の登録</h1>
          <div className="section-divider--tight" />

          {errorMessage && (
            <p className="text-[11px] text-red-600">{errorMessage}</p>
          )}
          <div
            className="border border-gray-300 rounded-md bg-gray-200
                          flex items-center justify-center h-18 text-m-medium"
          >
            ロゴ/説明画像
          </div>

          <div className="card space-y-3">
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

            {/* パスワード */}
            <div className="field">
              <div className="header-row">
                <label className="text-m-bold">パスワード</label>
                <span className="tag-required">必須</span>
              </div>
              <p className="text-s-medium text-gray-600">
                ※英字・数字・記号を含む8〜64桁
              </p>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="input w-full pr-10"
                  placeholder="8〜64桁で入力"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>

              <div className="relative">
                <input
                  type={showPasswordConfirm ? "text" : "password"}
                  name="passwordConfirm"
                  value={form.passwordConfirm}
                  onChange={handleChange}
                  className="input w-full pr-10"
                  placeholder="もう一度入力してください"
                />

                <button
                  type="button"
                  onClick={() => setShowPasswordConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showPasswordConfirm ? (
                    <Eye size={16} />
                  ) : (
                    <EyeOff size={16} />
                  )}
                </button>
              </div>
            </div>

            {/* 名前 */}
            <div className="field">
              <div className="header-row">
                <label className="text-m-bold">お名前</label>
                <span className="tag-required">必須</span>
              </div>

              <div className="definition-list text-m-medium px-5">
                {[
                  ["姓", "lastName", "例）山田"],
                  ["名", "firstName", "例）花子"],
                  ["セイ", "lastKana", "例）ヤマダ"],
                  ["メイ", "firstKana", "例）ハナコ"],
                ].map(([label, key, ph]) => (
                  <div key={key} className="definition-row items-center">
                    <span>{label}</span>
                    <input
                      name={key}
                      value={(form as any)[key]}
                      onChange={handleChange}
                      className="input"
                      placeholder={ph}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 生年月日 */}
            <div className="field">
              <div className="header-row">
                <label className="text-m-bold">生年月日</label>
                <span className="tag-required">必須</span>
              </div>

              <div className="flex items-center gap-2 text-m-medium px-5">
                <select
                  name="birthYear"
                  value={form.birthYear}
                  onChange={handleChange}
                  className="input"
                >
                  {Array.from({ length: currentYear - 1899 }, (_, i) => {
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
                  {Array.from({ length: daysInMonth }, (_, i) => (
                    <option key={i + 1}>{i + 1}</option>
                  ))}
                </select>
                日
              </div>
            </div>

            {/* 性別 */}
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

            {/* 電話番号 */}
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

          {/* 規約 */}
          <div className="card items-center">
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

          <button
            type="button"
            onClick={handleConfirmClick}
            aria-disabled={!canSubmit}
            className={`button-primary w-full ${
              !canSubmit ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            確認画面へ
          </button>
        </div>
      </div>
    </div>
  );
}
