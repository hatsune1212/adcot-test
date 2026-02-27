"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import CommonCloseConf from "@/components/common/modal/CommonCloseConf";
import CommonDeleteConf from "@/components/common/modal/CommonDeleteConf";
import CommonToast from "@/components/common/toast/CommonToast";
import { CATEGORY_TABS, CategoryKey } from "@/shared/categories";
import {
  getSalonDetail,
  createSalon,
  updateSalon,
  deleteSalon,
} from "@/actions/admin/salon";

type Status = "有効" | "停止";

type SalonForm = {
  id: string;
  status: Status;
  name: string;
  email: string;
  phone: string;
  types: CategoryKey[];
  adminMemo: string;
};

const initialForm: SalonForm = {
  id: "",
  status: "停止",
  name: "",
  email: "",
  phone: "",
  types: [],
  adminMemo: "",
};

function SalonRegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const salonId = searchParams.get("id");
  const isEdit = Boolean(salonId);

  const [form, setForm] = useState<SalonForm>(initialForm);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState<string | null>(null);
  const [isCloseOpen, setIsCloseOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  useEffect(() => {
    if (!salonId) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    getSalonDetail(salonId).then((res) => {
      if (cancelled) return;
      setLoading(false);
      if (res.code === 200 && res.data) {
        setForm({
          id: res.data.displayId,
          status: res.data.status,
          name: res.data.name,
          email: res.data.email,
          phone: res.data.tel,
          types: res.data.types,
          adminMemo: res.data.adminMemo ?? "",
        });
      } else if (res.code === 404) {
        setError("サロンが見つかりません。");
      } else if (res.code === 401) {
        setError("権限がありません。");
      } else {
        setError(res.message ?? "取得に失敗しました。");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [salonId]);

  const toggleType = (type: CategoryKey) => {
    setDirty(true);
    setForm((prev) => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter((t) => t !== type)
        : [...prev.types, type],
    }));
  };

  const handleSave = async () => {
    setError(null);
    const payload = {
      name: form.name,
      email: form.email,
      tel: form.phone,
      types: form.types,
      status: form.status,
      adminMemo: form.adminMemo || null,
    };
    if (isEdit && salonId) {
      const res = await updateSalon(salonId, payload);
      if (res.code !== 200) {
        setError(res.message ?? "更新に失敗しました。");
        return;
      }
      router.push("/admin/salon?toast=update");
    } else {
      const res = await createSalon(payload);
      if (res.code !== 200) {
        setError(res.message ?? "登録に失敗しました。");
        return;
      }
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

  const handleConfirmDelete = async () => {
    if (!salonId) return;
    setError(null);
    const res = await deleteSalon(salonId);
    setIsDeleteOpen(false);
    if (res.code !== 200) {
      setError(res.message ?? "削除に失敗しました。");
      return;
    }
    router.push("/admin/salon?toast=delete");
  };

  const handleExit = () => {
    setIsCloseOpen(false);
    router.push("/admin/salon");
  };

  return (
    <div className="page-content gap-6">
      {error && (
        <CommonToast message={error} onClose={() => setError(null)} />
      )}
      <div className="card gap-6">
        <div className="list-title-row">
          <div className="icon-square" />
          <h2 className="list-title">サロン情報</h2>
        </div>

        {loading ? (
          <div className="py-8 text-center text-m-medium text-gray-500">
            読み込み中...
          </div>
        ) : error && isEdit ? (
          <div className="py-6 flex flex-col gap-4">
            <p className="text-m-medium text-gray-700">{error}</p>
            <Link href="/admin/salon" className="text-m-medium text-primary-600 hover:underline">
              サロン一覧へ戻る
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-[160px_1fr] gap-y-10 gap-x-8 text-m-medium">
            <div className="pl-2 text-m-medium text-gray-600">サロンID</div>
            <div className="text-m-medium">{form.id || "—"}</div>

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
              {CATEGORY_TABS.map((t) => (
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
        )}
      </div>

      {!loading && !(error && isEdit) && (
        <>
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
                <button className="button-secondary" type="button">
                  パスワード再設定メール送信
                </button>
              )}
              <button
                className="button-secondary px-5"
                onClick={handleClose}
                type="button"
              >
                閉じる
              </button>
              <button
                className="button-primary px-5"
                onClick={handleSave}
                type="button"
              >
                保存
              </button>
            </div>
          </div>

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
        </>
      )}
    </div>
  );
}

export default function SalonRegisterPage() {
  return (
    // prob change the fallback
    <Suspense fallback={<div className="text-center p-10">Loading...</div>}>
      <SalonRegisterForm />
    </Suspense>
  )
}
