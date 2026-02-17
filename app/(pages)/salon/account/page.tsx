"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CommonCloseConf from "@/components/common/modal/CommonCloseConf";
import CommonErrorModal from "@/components/common/modal/CommonErrorModal";
import { CategoryKey } from "@/shared/categories";
import {
  getSalonAccount,
  saveSalonAccount,
} from "@/actions/salon/account";

type SalonAccountForm = {
  id: string;
  name: string;
  email: string;
  phone: string;
  types: CategoryKey[];
};

export default function SalonAccountPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState<SalonAccountForm>({
    id: "",
    name: "",
    email: "",
    phone: "",
    types: [],
  });

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const response = await getSalonAccount();
      setLoading(false);
      if (response.code !== 200 || !response.data) {
        showError([response.message ?? "アカウント情報の取得に失敗しました。"]);
        return;
      }
      setForm(response.data);
    };

    load();
  }, []);

  const handleSave = async () => {
    if (password && password !== passwordConfirm) {
      showError(["パスワードが一致しません"]);
      return;
    }

    const response = await saveSalonAccount({
      name: form.name,
      email: form.email,
      phone: form.phone,
      types: form.types,
      password: password || undefined,
    });

    if (response.code !== 200) {
      showError([response.message ?? "保存に失敗しました。"]);
      return;
    }

    setDirty(false);
    setPassword("");
    setPasswordConfirm("");
    sessionStorage.setItem(
      "toast",
      JSON.stringify({ message: "保存しました" }),
    );
    router.push("/salon/reservation");
  };

  const [dirty, setDirty] = useState(false);
  const [openCloseConf, setOpenCloseConf] = useState(false);

  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [openErrorModal, setOpenErrorModal] = useState(false);

  const showError = (messages: string[]) => {
    setErrorMessages(messages);
    setOpenErrorModal(true);
  };

  return (
    <div className="page-content gap-6">
      <div className="list-title-row">
        <div className="icon-square" />
        <h2 className="list-title">アカウント情報</h2>
      </div>

      <div className="card p-8 grid gap-6 text-m-medium">
        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-gray-600">サロンID</div>
          <div>{loading ? "読み込み中..." : form.id}</div>
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-gray-600">サロン名</div>
          <input
            className="input"
            value={form.name}
            onChange={(e) => {
              setForm({ ...form, name: e.target.value });
              setDirty(true);
            }}
          />
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-gray-600">メールアドレス / ログインID</div>
          <input
            className="input"
            value={form.email}
            onChange={(e) => {
              setForm({ ...form, email: e.target.value });
              setDirty(true);
            }}
          />
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-gray-600">パスワード変更</div>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setDirty(true);
            }}
          />
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-gray-600">パスワード確認</div>
          <input
            type="password"
            className="input"
            value={passwordConfirm}
            onChange={(e) => {
              setPasswordConfirm(e.target.value);
              setDirty(true);
            }}
          />
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-gray-600">電話番号</div>
          <input
            className="input"
            inputMode="numeric"
            value={form.phone}
            onChange={(e) => {
              setForm({
                ...form,
                phone: e.target.value.replace(/[^0-9]/g, ""),
              });
              setDirty(true);
            }}
          />
        </div>

        <div className="grid grid-cols-[200px_1fr] items-start">
          <div className="text-gray-600 pt-2">登録業態</div>
          <div className="flex gap-3 flex-wrap">
            {form.types.map((t) => (
              <span
                key={t}
                className="px-4 py-2 border rounded bg-gray-200 text-gray-800 text-s-medium"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          className="button-secondary px-6"
          onClick={() => {
            if (dirty) {
              setOpenCloseConf(true);
            } else {
              router.push("/salon/reservation");
            }
          }}
        >
          閉じる
        </button>

        <button className="button-primary px-6" onClick={handleSave}>
          保存
        </button>
      </div>
      <CommonCloseConf
        isOpen={openCloseConf}
        onCancel={() => setOpenCloseConf(false)}
        onExit={() => {
          setOpenCloseConf(false);
          router.push("/salon/reservation");
        }}
      />

      <CommonErrorModal
        isOpen={openErrorModal}
        messages={errorMessages}
        onClose={() => setOpenErrorModal(false)}
      />
    </div>
  );
}
