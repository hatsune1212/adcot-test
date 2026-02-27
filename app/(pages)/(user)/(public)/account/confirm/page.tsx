"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";

function CreateAccountConfirmForm() {
  const params = useSearchParams();
  const router = useRouter();
  const handleSendCode = () => {
    if (!email) return;

    router.push(
      `/account/confirm/authentication?email=${encodeURIComponent(email)}`,
    );
  };

  const email = params.get("email") ?? "";
  const lastName = params.get("lastName") ?? "";
  const firstName = params.get("firstName") ?? "";
  const lastKana = params.get("lastKana") ?? "";
  const firstKana = params.get("firstKana") ?? "";
  const birthYear = params.get("birthYear") ?? "";
  const birthMonth = params.get("birthMonth") ?? "";
  const birthDay = params.get("birthDay") ?? "";
  const gender = params.get("gender") ?? "";
  const phone = params.get("phone") ?? "";

  const query = new URLSearchParams({
    email,
    lastName,
    firstName,
    lastKana,
    firstKana,
    birthYear,
    birthMonth,
    birthDay,
    gender,
    phone,
  }).toString();

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <h1 className="text-m-bold">会員情報の確認</h1>
          <div className="section-divider--tight" />

          <div
            className="border border-gray-300 rounded-md bg-gray-200
                          flex items-center justify-center h-18 text-m-medium"
          >
            ロゴ/説明画像
          </div>

          <div className="card text-center gap-2">
            <button
              type="button"
              className="button-secondary w-full"
              onClick={handleSendCode}
            >
              認証コードを送信
            </button>
            <p className="text-s-medium">
              ご登録のメールアドレスに認証コードを送信します
              <br />
              「adcot.co.jp」からの受信を許可してください
            </p>
          </div>

          <div className="card space-y-2">
            <div className="field">
              <p className="text-m-bold">メールアドレス / ログインID</p>
              <p className="text-m-medium px-4">{email}</p>
            </div>

            <div className="field">
              <p className="text-m-bold">パスワード</p>
              <p className="text-m-medium px-4">***************</p>
              <p className="text-s-medium text-gray-500">
                セキュリティ保護のため表示していません
              </p>
            </div>

            <div className="field">
              <p className="text-m-bold">お名前</p>
              <p className="text-m-medium px-4">
                {lastName} {firstName}
              </p>
              <p className="text-m-medium px-4">
                {lastKana} {firstKana}
              </p>
            </div>

            <div className="field">
              <p className="text-m-bold">生年月日</p>
              <p className="text-m-medium px-4">
                {birthYear}年 {birthMonth}月 {birthDay}日
              </p>
            </div>

            <div className="field">
              <p className="text-m-bold">性別</p>
              <p className="text-m-medium px-4">{gender}</p>
            </div>

            <div className="field">
              <p className="text-m-bold">電話番号</p>
              <p className="text-m-medium px-4">{phone}</p>
            </div>
          </div>

          <div className="card gap-2 text-center">
            <button
              type="button"
              className="button-secondary w-full"
              onClick={handleSendCode}
            >
              認証コードを送信
            </button>
            <p className="text-s-medium">
              ご登録のメールアドレスに認証コードを送信します
              <br />
              「adcot.co.jp」からの受信を許可してください
            </p>
          </div>

          <button
            className="button-secondary"
            onClick={() => router.push(`/account?${query}`)}
          >
            戻る
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CreateAccountConfirmPage() {
  return (
    <Suspense fallback={<div className="text-center p-10">Loading...</div>}>
      <CreateAccountConfirmForm />
    </Suspense>
  )
}