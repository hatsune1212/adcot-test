"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useEffect, useMemo, useRef, useCallback, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import CommonErrorModal from "@/components/common/modal/CommonErrorModal";
import { TERMS_CONTENT } from "./termsContent";

const TOTAL_STEPS = 7;

export default function CreateAccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentYear = new Date().getFullYear();
  const defaultYear = currentYear - 20;

  const [currentStep, setCurrentStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [isErrorOpen, setIsErrorOpen] = useState(false);

  const termsScrollRef = useRef<HTMLDivElement>(null);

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

  const validatePassword = (v: string) =>
    /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{8,64}$/.test(v);

  const canProceedStep = useCallback(
    (step: number): boolean => {
      switch (step) {
        case 1:
          return !!(
            form.lastName?.trim() &&
            form.firstName?.trim() &&
            form.lastKana?.trim() &&
            form.firstKana?.trim()
          );
        case 2:
          return !!(form.birthYear && form.birthMonth && form.birthDay);
        case 3:
          return !!form.email?.trim();
        case 4:
          return (
            validatePassword(form.password) &&
            form.password === form.passwordConfirm
          );
        case 5:
          return !!form.gender;
        case 6:
          return !!form.phone?.trim();
        case 7:
          return hasScrolledToBottom;
        default:
          return false;
      }
    },
    [form, hasScrolledToBottom],
  );

  const validateForm = (): string[] => {
    const errors: string[] = [];

    if (!form.email) errors.push("メールアドレスを入力してください。");
    if (!form.lastName) errors.push("姓を入力してください。");
    if (!form.firstName) errors.push("名を入力してください。");
    if (!form.lastKana) errors.push("セイを入力してください。");
    if (!form.firstKana) errors.push("メイを入力してください。");
    if (!form.birthYear || !form.birthMonth || !form.birthDay)
      errors.push("生年月日を入力してください。");
    if (!form.gender) errors.push("性別を選択してください。");
    if (!form.phone) errors.push("電話番号を入力してください。");

    if (!validatePassword(form.password)) {
      errors.push(
        "パスワードは英字・数字・記号を含む8〜64桁で入力してください。",
      );
    }

    if (form.password !== form.passwordConfirm) {
      errors.push("パスワードが一致していません。");
    }

    if (!hasScrolledToBottom) {
      errors.push("利用規約を最後までお読みください。");
    }

    return errors;
  };

  const handleTermsScroll = useCallback(() => {
    const el = termsScrollRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const threshold = 10;
    if (scrollTop + clientHeight >= scrollHeight - threshold) {
      setHasScrolledToBottom(true);
    }
  }, []);

  const handleConfirmClick = () => {
    const errors = validateForm();

    if (errors.length > 0) {
      setErrorMessages(errors);
      setIsErrorOpen(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const { password, passwordConfirm, agreed, ...sendData } = form;

    try {
      sessionStorage.setItem("account_temp_password", password);
    } catch {
      // ignore
    }

    router.push(`/account/confirm?${new URLSearchParams(sendData as any)}`);
  };

  const goNext = () => {
    if (!canProceedStep(currentStep)) return;
    if (currentStep < TOTAL_STEPS) setCurrentStep((s) => s + 1);
  };

  const goBack = () => {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
  };

  return (
    <>
      <div className="page-root min-h-screen bg-[#FFFCF5] flex flex-col">
        <div className="page-inner flex-1 flex flex-col pb-0">
          <div className="page-content account-create-page gap-10 flex-1 pb-28">
            <p className="text-s-medium text-gray-600 mb-2"></p>
            <div className="rounded-md flex items-center justify-center h-18 text-m-medium">
              <Image
                src="/images/user/adcot_logo.png"
                alt="adcot ロゴ"
                width={200}
                height={40}
                className="object-contain"
              />
            </div>

            {/* Step 1: 名前 */}
            {currentStep === 1 && (
              <div className="card py-6">
                <div className="field gap-4">
                  <div className="header-row justify-center flex-col gap-5">
                    <Image
                      src="/images/user/account-icon1.png"
                      alt=""
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                    <label className="account-step-title">
                      お名前を入力してください
                    </label>
                  </div>
                  <div className="definition-list text-m-medium px-5 space-y-1">
                    <div className="grid grid-cols-2 gap-1">
                      <div className="w-full">
                        <input
                          name="lastName"
                          value={form.lastName}
                          onChange={handleChange}
                          className="input w-full"
                          placeholder="姓"
                          autoFocus
                        />
                      </div>
                      <div className="w-full">
                        <input
                          name="firstName"
                          value={form.firstName}
                          onChange={handleChange}
                          className="input w-full"
                          placeholder="名"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1">
                      <div className="w-full">
                        <input
                          name="lastKana"
                          value={form.lastKana}
                          onChange={handleChange}
                          className="input w-full"
                          placeholder="セイ"
                        />
                      </div>
                      <div className="w-full">
                        <input
                          name="firstKana"
                          value={form.firstKana}
                          onChange={handleChange}
                          className="input w-full"
                          placeholder="メイ"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: 生年月日 */}
            {currentStep === 2 && (
              <div className="card space-y-3">
                <div className="field">
                  <div className="header-row justify-center flex-col gap-5 text-center">
                    <Image
                      src="/images/user/account-icon2-new.png"
                      alt=""
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                    <label className="account-step-title">
                      生年月日を入力してください
                    </label>
                  </div>
                  <p className="text-center text-[#4E4E4E] font-normal text-[13px]">
                    パスワード忘れの際などに利用します
                  </p>
                  <div className="flex items-center gap-2 text-m-medium px-5">
                    <select
                      name="birthYear"
                      value={form.birthYear}
                      onChange={handleChange}
                      className="input"
                    >
                      {Array.from({ length: currentYear - 1899 }, (_, i) => {
                        const y = currentYear - i;
                        return (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        );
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
                        <option key={i + 1} value={i + 1}>
                          {i + 1}
                        </option>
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
                        <option key={i + 1} value={i + 1}>
                          {i + 1}
                        </option>
                      ))}
                    </select>
                    日
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: メールアドレス */}
            {currentStep === 3 && (
              <div className="card space-y-3 px-9">
                <div className="field">
                  <div className="header-row justify-center flex-col gap-5 text-center">
                    <Image
                      src="/images/user/account-icon3.png"
                      alt=""
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                    <label className="account-step-title">
                      メールアドレスを入力してください
                    </label>
                  </div>
                  <p className="text-center text-[#4E4E4E] font-normal text-[13px]">
                    このメールアドレスがログインIDになります
                  </p>
                  <input
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="input w-full"
                    placeholder="例）abc@xxxxx.co.jp"
                    autoFocus
                  />
                </div>
              </div>
            )}

            {/* Step 4: パスワード */}
            {currentStep === 4 && (
              <div className="card space-y-3 max-w-[360px] mx-auto">
                <div className="field">
                  <div className="header-row justify-center flex-col gap-5 text-center">
                    <Image
                      src="/images/user/account-icon4.png"
                      alt=""
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                    <label className="account-step-title">
                      パスワードを入力してください
                    </label>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      className="input w-full pr-10"
                      placeholder="8〜64桁で入力"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                      aria-label="パスワード表示切替"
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
                      aria-label="パスワード確認表示切替"
                    >
                      {showPasswordConfirm ? (
                        <Eye size={16} />
                      ) : (
                        <EyeOff size={16} />
                      )}
                    </button>
                  </div>
                  <p className="text-s-medium text-gray-600">
                    ※英字・数字・記号を含む8〜64桁
                  </p>
                </div>
              </div>
            )}

            {/* Step 5: 性別 */}
            {currentStep === 5 && (
              <div className="card space-y-3 max-w-[360px] mx-auto">
                <div className="field">
                  <div className="header-row justify-center flex-col gap-5 text-center">
                    <label className="account-step-title">
                      性別を入力してください
                    </label>
                  </div>
                  <p className="text-center text-[#4E4E4E] font-normal text-[13px]">
                    サロンの予約などに使用します
                  </p>
                  <div className="flex flex-col gap-2 mt-2">
                    {["女性", "男性", "その他"].map((g) => (
                      <label
                        key={g}
                        className="flex items-center gap-3 px-3 py-2 border border-[#FFF3DB] rounded-[8px] bg-white"
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={g}
                          checked={form.gender === g}
                          onChange={handleChange}
                          className="appearance-none w-4 h-4 rounded-full border-2 border-[#F9A53F] checked:bg-[#F9A53F] checked:border-[#F9A53F]"
                        />
                        <span className="flex-1 text-center text-m-medium">
                          {g}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 6: 電話番号 */}
            {currentStep === 6 && (
              <div className="card space-y-3 max-w-[360px] mx-auto">
                <div className="field">
                  <div className="header-row justify-center flex-col gap-5 text-center">
                    <Image
                      src="/images/user/account-icon5.png"
                      alt=""
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                    <label className="account-step-title">
                      電話番号を入力してください
                    </label>
                  </div>
                  <p className="text-center text-[#4E4E4E] font-normal text-[13px]">
                    サロン予約に使用します
                  </p>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    className="input w-full"
                    placeholder="08012341234"
                    autoFocus
                  />
                </div>
              </div>
            )}

            {/* Step 7: 利用規約 */}
            {currentStep === 7 && (
              <div className="card space-y-4 max-w-[360px] mx-auto">
                <div className="field">
                  <div
                    ref={termsScrollRef}
                    onScroll={handleTermsScroll}
                    className="max-h-64 overflow-y-auto rounded-md p-4 text-s-medium whitespace-pre-wrap"
                  >
                    <label className="account-step-title block mb-2 text-center text-[18px]">
                      利用規約
                    </label>
                    {TERMS_CONTENT}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        {/* 進捗ドット＋ボタン固定エリア */}
        <div className="fixed inset-x-0 bottom-0">
          {/* 進捗ドット（背景色はページと同じ） */}
          <div className="max-w-lg mx-auto px-4 pt-4 pb-3">
            <div
              className="flex justify-center gap-2"
              aria-label={`Step ${currentStep} of ${TOTAL_STEPS}`}
            >
              {Array.from({ length: TOTAL_STEPS }, (_, i) => (
                <span
                  key={i}
                  className={`inline-block w-1.5 h-1.5 rounded-full transition-colors ${
                    i + 1 === currentStep ? "bg-[#f2a24c]" : "bg-[#f9d8b7]"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* ボタンエリアのみ画面横幅いっぱい白背景 */}
          <div className="bg-white">
            <div className="max-w-lg mx-auto px-4 pt-4 pb-6">
              {currentStep < TOTAL_STEPS ? (
                // 戻る・次へ（ステップ1〜6）
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={
                      currentStep === 1 ? () => router.push("/login") : goBack
                    }
                    className="flex-1 text-m-bold py-3 rounded-[24px] border border-[#008ACF] text-[#008ACF] bg-white"
                  >
                    戻る
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={!canProceedStep(currentStep)}
                    className={`flex-1 text-m-bold py-3 rounded-[24px] border ${
                      canProceedStep(currentStep)
                        ? "bg-[#008ACF] border-[#008ACF] text-white"
                        : "bg-gray-300 border-gray-300 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    次へ
                  </button>
                </div>
              ) : (
                // 戻る・「利用規約に同意して進む」（ステップ7）
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={goBack}
                    className="w-full text-m-bold py-3 rounded-[24px] border border-[#008ACF] text-[#008ACF] bg-white"
                  >
                    戻る
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmClick}
                    disabled={!hasScrolledToBottom}
                    className={
                      hasScrolledToBottom
                        ? "w-full text-m-bold py-3 rounded-[24px] border bg-[#008ACF] border-[#008ACF] text-white"
                        : "w-full text-m-bold py-3 rounded-[24px] border border-gray-300 bg-gray-300 text-gray-500 cursor-not-allowed"
                    }
                  >
                    利用規約に同意して進む
                  </button>
                </div>
              )}
            </div>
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
