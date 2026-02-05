"use client";

import { useState, useMemo } from "react";
import { Eye, EyeOff } from "lucide-react";
import CommonErrorModal from "@/components/common/modal/CommonErrorModal";
import CommonToast from "@/components/common/toast/CommonToast";

export default function AccountPage() {
  const currentYear = new Date().getFullYear();

  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [isErrorOpen, setIsErrorOpen] = useState(false);
  const [isToastOpen, setIsToastOpen] = useState(false);

  const [form, setForm] = useState({
    email: "abc@xxxxx.co.jp",
    password: "",
    passwordConfirm: "",
    lastName: "山田",
    firstName: "花子",
    lastKana: "ヤマダ",
    firstKana: "ハナコ",
    birthYear: "1990",
    birthMonth: "5",
    birthDay: "5",
    gender: "女性",
    phone: "09012345678",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const daysInMonth = useMemo(() => {
    if (!form.birthYear || !form.birthMonth) return 31;
    return new Date(
      Number(form.birthYear),
      Number(form.birthMonth),
      0,
    ).getDate();
  }, [form.birthYear, form.birthMonth]);

  const validatePassword = (v: string) =>
    /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{8,64}$/.test(v);

  const validateForm = (): string[] => {
    const errors: string[] = [];

    if (!form.lastName) errors.push("姓を入力してください。");
    if (!form.firstName) errors.push("名を入力してください。");
    if (!form.lastKana) errors.push("セイを入力してください。");
    if (!form.firstKana) errors.push("メイを入力してください。");
    if (!form.birthYear || !form.birthMonth || !form.birthDay)
      errors.push("生年月日を入力してください。");
    if (!form.gender) errors.push("性別を選択してください。");
    if (!form.phone) errors.push("電話番号を入力してください。");
    if (form.password || form.passwordConfirm) {
      if (!validatePassword(form.password)) {
        errors.push(
          "パスワードは英字・数字・記号を含む8〜64桁で入力してください。",
        );
      }
      if (form.password !== form.passwordConfirm) {
        errors.push("パスワードが一致していません。");
      }
    }

    return errors;
  };

  const handleSave = () => {
    const errors = validateForm();

    if (errors.length > 0) {
      setErrorMessages(errors);
      setIsErrorOpen(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    console.log("save", form);

    setIsToastOpen(true);

    setTimeout(() => {
      setIsToastOpen(false);
    }, 3000);
  };

  return (
    <>
      <div className="page-root">
        <div className="page-inner">
          <div className="page-content">
            <h1 className="text-m-bold">会員情報の情報</h1>
            <div className="section-divider--tight" />

            <div className="card space-y-3">
              <div className="field">
                <div className="header-row">
                  <label className="text-m-bold">ID（メールアドレス）</label>
                  <span className="tag-required">必須</span>
                </div>
                <input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="input"
                />
              </div>

              <div className="field">
                <div className="header-row">
                  <label className="text-m-bold">パスワード変更</label>
                  <span className="tag-required">必須</span>
                </div>
                <p className="text-s-medium text-gray-600">
                  ※変更したい場合のみ入力（英字・数字・記号を含む8〜64桁）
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

              <div className="field">
                <div className="header-row">
                  <label className="text-m-bold">お名前</label>
                  <span className="tag-required">必須</span>
                </div>

                <div className="definition-list text-m-medium px-5">
                  {[
                    ["姓", "lastName"],
                    ["名", "firstName"],
                    ["セイ", "lastKana"],
                    ["メイ", "firstKana"],
                  ].map(([label, key]) => (
                    <div key={key} className="definition-row items-center">
                      <span>{label}</span>
                      <input
                        name={key}
                        value={(form as any)[key]}
                        onChange={handleChange}
                        className="input"
                      />
                    </div>
                  ))}
                </div>
              </div>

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
                    {Array.from({ length: daysInMonth }, (_, i) => (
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
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="button-primary w-full"
            >
              保存
            </button>
          </div>
        </div>
      </div>

      <CommonErrorModal
        isOpen={isErrorOpen}
        messages={errorMessages}
        onClose={() => setIsErrorOpen(false)}
      />
      {isToastOpen && (
        <CommonToast
          message="保存しました"
          onClose={() => setIsToastOpen(false)}
        />
      )}
    </>
  );
}
