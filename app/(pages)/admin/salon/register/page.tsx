"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSalonStore } from "../_store/useSalonStore";
import CommonCloseConf from "@/components/common/modal/CommonCloseConf";
import CommonDeleteConf from "@/components/common/modal/CommonDeleteConf";

type SalonType = "ヘア" | "ネイル" | "まつ毛" | "リラク" | "エステ";
type Status = "有効" | "停止";

type SalonForm = {
  id: string;
  status: Status;
  name: string;
  email: string;
  phone: string;
  types: SalonType[];
  adminMemo: string;
};

export default function SalonRegisterPage() {
  const getSalon = useSalonStore((s) => s.getSalon);
  const updateSalon = useSalonStore((s) => s.updateSalon);
  const deleteSalon = useSalonStore((s) => s.deleteSalon);
  const addSalon = useSalonStore((s) => s.addSalon);
  const router = useRouter();
  const searchParams = useSearchParams();
  const salonId = searchParams.get("id");
  const isEdit = Boolean(salonId);

  const [confirm, setConfirm] = useState<{
    message: string;
    onConfirm: (() => void) | null;
  }>({
    message: "",
    onConfirm: null,
  });

  const openConfirmModal = (message: string, onConfirm: () => void) => {
    setConfirm({ message, onConfirm });
  };

  const [form, setForm] = useState<SalonForm>({
    id: "",
    status: "停止",
    name: "",
    email: "",
    phone: "",
    types: [],
    adminMemo: "",
  });

  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!salonId) return;

    const salon = getSalon(salonId);
    if (salon) setForm(salon);
  }, [salonId]);

  const toggleType = (type: SalonType) => {
    setDirty(true);
    setForm((prev) => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter((t) => t !== type)
        : [...prev.types, type],
    }));
  };

  const handleSave = () => {
    if (isEdit) {
      updateSalon(form)
      router.push("/admin/salon?toast=update")
    } else {
      addSalon(form)
      router.push("/admin/salon?toast=create");
    }
  };

  const handleClose = () => {
    if (dirty) {
      setIsCloseOpen(true);
    } else {
      router.push("/admin/salon");
    }
  };

  const handleDelete = () => {
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    deleteSalon(form.id);
    setIsDeleteOpen(false);
    router.push("/admin/salon?toast=delete")
  };

  const handleExit = () => {
    setIsCloseOpen(false);
    router.push("/admin/salon");
  };

  const [isCloseOpen, setIsCloseOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <div className="page-content gap-6">
      <div className="card gap-6">
        <div className="list-title-row">
          <div className="icon-square" />
          <h2 className="list-title">サロン情報</h2>
        </div>

        <div className="grid grid-cols-[160px_1fr] gap-y-10 gap-x-8 text-m-medium">
          <div className="pl-2 text-m-medium text-gray-600">サロンID</div>
          <div className="text-m-medium">{form.id}</div>

          <div className="pl-2 text-m-medium text-gray-600">
            アカウントステータス
          </div>
          <div className="flex gap-6">
            {(["有効", "停止"] as Status[]).map((s) => (
              <label key={s} className="flex items-center gap-1">
                <input
                  type="radio"
                  checked={form.status === s}
                  onChange={() => {
                    setDirty(true);
                    setForm({ ...form, status: s });
                  }}
                />
                {s}
              </label>
            ))}
          </div>

          <div className="pl-2 text-m-medium text-gray-600">サロン名</div>
          <input
            className="input text-m-medium"
            value={form.name}
            placeholder={!isEdit ? "サロン名を入力" : undefined}
            onChange={(e) => {
              setDirty(true);
              setForm({ ...form, name: e.target.value });
            }}
          />

          <div className="pl-2 text-m-medium text-gray-600">
            メールアドレス / ログインID
          </div>
          <input
            className="input text-m-medium"
            value={form.email}
            placeholder={!isEdit ? "sample@salon.co.jp" : undefined}
            onChange={(e) => {
              setDirty(true);
              setForm({ ...form, email: e.target.value });
            }}
          />
          <div className="pl-2 text-m-medium text-gray-600">電話番号</div>
          <input
            className="input text-m-medium"
            value={form.phone}
            placeholder={!isEdit ? "09012345678" : undefined}
            onChange={(e) => {
              setDirty(true);
              setForm({ ...form, phone: e.target.value });
            }}
          />

          <div className="pl-2 text-m-medium text-gray-600">業態選択</div>
          <div className="flex gap-3 flex-wrap">
            {(
              ["ヘア", "ネイル", "まつ毛", "リラク", "エステ"] as SalonType[]
            ).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => toggleType(t)}
                className={`px-4 py-2 border rounded text-s-medium transition ${
                  form.types.includes(t)
                    ? "bg-gray-200 border-gray-500 text-gray-800 font-medium"
                    : "bg-white border-gray-300 text-gray-500"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="pl-2 text-m-medium text-gray-600">管理者メモ</div>
          <textarea
            className="input text-m-medium h-28"
            value={form.adminMemo}
            placeholder={!isEdit ? "管理者用のメモを入力" : undefined}
            onChange={(e) => {
              setDirty(true);
              setForm({ ...form, adminMemo: e.target.value });
            }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          {isEdit && (
            <button className="button-secondary px-5" onClick={handleDelete}>
              削除
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isEdit && (
            <button className="button-secondary">
              パスワード再設定メール送信
            </button>
          )}
          <button className="button-secondary px-5" onClick={handleClose}>
            閉じる
          </button>
          <button className="button-primary px-5" onClick={handleSave}>
            保存
          </button>
        </div>
      </div>

      {/* ===== 仮モーダル ===== */}
      {confirm.onConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg w-[420px] p-6 flex flex-col gap-6">
            <div>{confirm.message}</div>

            <div className="flex justify-end gap-3">
              <button
                className="button-secondary"
                onClick={() => setConfirm({ message: "", onConfirm: null })}
              >
                キャンセル
              </button>
              <button
                className="button-primary px-6"
                onClick={() => {
                  confirm.onConfirm?.();
                  setConfirm({ message: "", onConfirm: null });
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
      <CommonCloseConf
        isOpen={isCloseOpen}
        onCancel={() => setIsCloseOpen(false)}
        onExit={handleExit}
      />

      <CommonDeleteConf
        isOpen={isDeleteOpen}
        onCancel={() => setIsDeleteOpen(false)}
        onDelete={handleConfirmDelete}
      />
    </div>
  );
}
