"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MenuForm,
  createEmptyMenu,
  getMenuById,
  saveMenu,
  deleteMenu,
} from "../_utils/menuStorage";

export default function MenuRegisterPage() {
  const router = useRouter();
  const params = useSearchParams();

  const menuId = params.get("id");
  const isEdit = Boolean(menuId);

  const [form, setForm] = useState<MenuForm>(createEmptyMenu());
  const [dirty, setDirty] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const moveSetMenuByDrag = (from: number, to: number) => {
    if (from === to) return;

    const next = [...form.setMenus];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);

    update("setMenus", next);
  };

  const [confirm, setConfirm] = useState<{
    message: string;
    onConfirm: (() => void) | null;
  }>({ message: "", onConfirm: null });

  const openConfirmModal = (message: string, onConfirm: () => void) => {
    setConfirm({ message, onConfirm });
  };

  const menuNameFromList = params.get("name");
  const createDummyFromList = (
    id: string,
    nameFromList?: string | null
  ): MenuForm => ({
    id,
    isPublic: true,
    name:
      nameFromList && nameFromList.trim() !== ""
        ? nameFromList
        : `メニュー ${id}`,
    price: "5000",
    duration: "60分",
    description: "こちらは一覧表示用のダミーデータです。",
    notice: "特記事項はありません。",
    tags: ["カット", "カラー"],
    images: [],
    setMenus: [
      {
        id: "DUMMY-SET-1",
        salonName: "サロンA",
        menuName: "セットメニュー1",
      },
    ],
  });
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!menuId) return;
    if (initializedRef.current) return;

    const data = getMenuById(menuId);
    setForm(data ? data : createDummyFromList(menuId, menuNameFromList));

    initializedRef.current = true;
  }, [menuId]);

  useEffect(() => {
    const raw = sessionStorage.getItem("selectedSetMenus");
    if (!raw) return;

    const selected = JSON.parse(raw) as {
      id: string;
      salonName: string;
      menuName: string;
    }[];

    setForm((prev) => ({
      ...prev,
      setMenus: [
        ...prev.setMenus,
        ...selected.filter((s) => !prev.setMenus.some((p) => p.id === s.id)),
      ],
    }));

    setDirty(true);
    sessionStorage.removeItem("selectedSetMenus");
  }, []);

  const update = <K extends keyof MenuForm>(key: K, value: MenuForm[K]) => {
    setDirty(true);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    saveMenu({
      ...form,
      id: isEdit ? menuId! : crypto.randomUUID(),
    });
    router.push("../menu_list");
  };

  const handleClose = () => {
    if (dirty) {
      openConfirmModal("変更内容があります。閉じますか？", () =>
        router.push("../menu_list")
      );
    } else {
      router.push("../menu_list");
    }
  };

  const handleDelete = () => {
    openConfirmModal("このメニューを削除しますか？", () => {
      deleteMenu(form.id);
      router.push("../menu_list");
    });
  };

  const removeSetMenu = (id: string) => {
    update(
      "setMenus",
      form.setMenus.filter((m) => m.id !== id)
    );
  };

  return (
    <div className="page-content gap-6">
      <div className="list-title-row">
        <div className="icon-square" />
        <h2 className="list-title">サロンメニュー登録</h2>
      </div>

      <div className="card p-8 text-m-medium">
        <div className="grid gap-y-6">
          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="pl-2 text-gray-600">メニュー公開</div>
            <div className="flex gap-6">
              {(["公開", "非公開"] as const).map((v) => (
                <label key={v} className="flex items-center gap-1">
                  <input
                    type="radio"
                    checked={form.isPublic === (v === "公開")}
                    onChange={() => update("isPublic", v === "公開")}
                  />
                  {v}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="pl-2 text-gray-600">メニュー名</div>
            <input
              className="input"
              value={form.name}
              placeholder={!isEdit ? "メニュー名を入力" : undefined}
              onChange={(e) => update("name", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-start">
            <div className="pl-2 text-gray-600 pt-2">メニュータグ</div>
            <div className="flex gap-3 flex-wrap">
              {[
                "カット",
                "カラー",
                "トリートメント",
                "パーマ",
                "着付け",
                "縮毛矯正",
              ].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    update(
                      "tags",
                      form.tags.includes(tag)
                        ? form.tags.filter((t) => t !== tag)
                        : [...form.tags, tag]
                    )
                  }
                  className={`px-4 py-2 border rounded text-s-medium transition ${
                    form.tags.includes(tag)
                      ? "bg-blue-50 border-blue-500 text-blue-700 font-medium"
                      : "bg-white border-gray-300 text-gray-500"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="pl-2 text-gray-600">料金（税込価格）</div>
            <div className="flex items-center gap-2">
              <span>¥</span>
              <input
                className="input w-40"
                value={form.price}
                placeholder={!isEdit ? "料金を入力" : undefined}
                onChange={(e) => update("price", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="pl-2 text-gray-600">施術時間の目安</div>
            <select
              className="input w-60"
              value={form.duration}
              onChange={(e) => update("duration", e.target.value)}
            >
              <option value="">施術時間の目安を選択</option>
              <option value="30分">30分</option>
              <option value="60分">60分</option>
              <option value="90分">90分</option>
            </select>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-start">
            <div className="pl-2 text-gray-600 pt-2">メニュー説明文</div>
            <textarea
              className="input h-32"
              value={form.description}
              placeholder={!isEdit ? "サービス説明文を入力" : undefined}
              onChange={(e) => update("description", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-start">
            <div className="pl-2 text-gray-600 pt-2">メニュー画像</div>
            <div className="grid gap-4">
              <div className="border border-dashed rounded-md p-6 text-center text-gray-400">
                ファイルをアップロード
              </div>
            </div>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-start">
            <div className="pl-2 text-gray-600 pt-2">メニューの確認事項</div>
            <textarea
              className="input h-28"
              value={form.notice}
              placeholder={!isEdit ? "メニューの確認事項を入力" : undefined}
              onChange={(e) => update("notice", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-start">
            <div className="pl-2 text-gray-600 pt-2">セットメニュー選択</div>

            <div className="border border-gray-300 rounded-md bg-white px-6 py-3">
              <div className="grid grid-cols-[1fr_1fr_120px] items-center py-2">
                <div className="font-medium text-gray-700">サロン名</div>
                <div className="font-medium text-gray-700">メニュー名</div>
                <div className="flex justify-end">
                  <button
                    className="button-secondary button-xs"
                    onClick={() => {
                      sessionStorage.setItem(
                        "currentSetMenus",
                        JSON.stringify(form.setMenus)
                      );
                      router.push("./menu_register/setmenu_register");
                    }}
                  >
                    セットメニュー検索
                  </button>
                </div>
              </div>
              <div className="section-divider--tight" />

              {form.setMenus.map((m, i) => (
                <div key={m.id}>
                  <div
                    className="grid grid-cols-[1fr_1fr_120px] items-center py-3 px-4 text-m-medium hover:bg-gray-50"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null) {
                        moveSetMenuByDrag(dragIndex, i);
                        setDragIndex(null);
                      }
                    }}
                  >
                    <div>{m.salonName}</div>
                    <div>{m.menuName}</div>

                    <div className="flex justify-end items-center gap-8">
                      <button
                        onClick={() => removeSetMenu(m.id)}
                        className="text-[18px] text-gray-500 hover:text-gray-700"
                        aria-label="削除"
                      >
                        ×
                      </button>

                      <span
                        draggable
                        onDragStart={() => setDragIndex(i)}
                        onDragEnd={() => setDragIndex(null)}
                        className="text-[18px] text-gray-400 cursor-grab active:cursor-grabbing select-none"
                        aria-label="並び替え"
                        title="ドラッグして並び替え"
                      >
                        ≡
                      </span>
                    </div>
                  </div>

                  {i !== form.setMenus.length - 1 && (
                    <div className="section-divider--tight" />
                  )}
                </div>
              ))}

              {form.setMenus.length === 0 && (
                <div className="text-center text-gray-400 py-6">
                  セットメニューが選択されていません
                </div>
              )}
            </div>
          </div>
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
          <button className="button-secondary px-5" onClick={handleClose}>
            閉じる
          </button>
          <button className="button-primary px-5" onClick={handleSave}>
            保存
          </button>
        </div>
      </div>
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
                className="button-primary"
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
    </div>
  );
}
