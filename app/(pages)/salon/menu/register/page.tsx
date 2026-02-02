"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DUMMY_SET_MENUS } from "../_utils/menuStorage";
import CommonToast from "@/components/common/toast/CommonToast";

import {
  MenuForm,
  createEmptyMenu,
  getMenuById,
  saveMenu,
  deleteMenu,
} from "../_utils/menuStorage";
import CommonCloseConf from "@/components/common/modal/CommonCloseConf";
import CommonDeleteConf from "@/components/common/modal/CommonDeleteConf";
import CommonErrorModal from "@/components/common/modal/CommonErrorModal";

type MenuImage = {
  id: string;
  file: File;
  url: string;
};

export default function MenuRegisterPage() {
  const router = useRouter();
  const params = useSearchParams();

  const menuId = params.get("id");
  const isEdit = Boolean(menuId);

  const [form, setForm] = useState<MenuForm>(() => {
    const base = createEmptyMenu();
    // 新規登録時のみ：非公開デフォルト / 施術時間60分デフォルト
    return {
      ...base,
      isPublic: false,
      duration: base.duration && base.duration !== "" ? base.duration : "60分",
      images: (base.images ?? []) as any,
    };
  });

  const [dirty, setDirty] = useState(false);

  // 画像（Fileを保持するため、MenuForm.images とは別で状態管理）
  const [images, setImages] = useState<MenuImage[]>([]);

  // DnD
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const [openCloseConf, setOpenCloseConf] = useState(false);
  const [openDeleteConf, setOpenDeleteConf] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [openErrorModal, setOpenErrorModal] = useState(false);

  const showError = (messages: string[]) => {
    setErrorMessages(messages);
    setOpenErrorModal(true);
  };
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  useEffect(() => {
    const raw = sessionStorage.getItem("toast");
    if (!raw) return;

    const { message } = JSON.parse(raw);
    setToastMessage(message);

    sessionStorage.removeItem("toast");
  }, []);
  useEffect(() => {
    if (!showToast) return;
    const t = setTimeout(() => setShowToast(false), 3000);
    return () => clearTimeout(t);
  }, [showToast]);

  const handleSave = () => {
    const errors: string[] = [];

    if (!form.name || form.name.trim() === "") {
      errors.push("メニュー名を入力してください");
    }

    if (!form.price || form.price.trim() === "") {
      errors.push("料金を入力してください");
    }

    if (errors.length > 0) {
      showError(errors);
      return;
    }

    const imagesForSave = images.map((img, idx) => ({
      id: img.id,
      name: img.file.name,
      order: idx,
    }));

    const id = isEdit && menuId ? menuId : crypto.randomUUID();

    saveMenu({
      ...form,
      id,
      isPublic: form.isPublic,
      duration: form.duration && form.duration !== "" ? form.duration : "60分",
      images: imagesForSave as any,
    });
    sessionStorage.setItem(
      "toast",
      JSON.stringify({ message: "保存しました" }),
    );

    router.push("../menu");
  };

  const initializedRef = useRef(false);

  const createDummyMenuForEdit = (id: string): MenuForm => ({
    id,
    isPublic: true,
    name: "カット＋カラー",
    price: "4500",
    duration: "90分",
    description: "詳細確認",
    notice: "ロング料金が発生する場合があります。",
    tags: ["カット", "カラー", "トリートメント"],
    images: [{ id: "img-1", name: "style_01.jpg", order: 0 }] as any,

    setMenus: DUMMY_SET_MENUS.slice(0, 2).map((m) => ({
      id: m.id,
      salonName: m.salon.name,
      menuName: m.menu.name,
    })),
  });

  const MENU_TAG_GROUPS = {
    サロンメニュー: [
      "カット",
      "カラー",
      "トリートメント",
      "パーマ",
      "着付け",
      "縮毛矯正",
    ],
    エステメニュー: [
      "ボディトリートメント",
      "ボディケア・マッサージ",
      "足裏・リフレ",
    ],
  } as const;

  useEffect(() => {
    if (!menuId) return;
    if (initializedRef.current) return;

    const data = getMenuById(menuId);

    if (data) {
      setForm(data);
    } else {
      const dummy = createDummyMenuForEdit(menuId);
      setForm(dummy);

      setImages([
        {
          id: "img-1",
          file: new File([], "style_01.jpg"),
          url: "/dummy/style_01.jpg",
        },
        {
          id: "img-2",
          file: new File([], "style_02.jpg"),
          url: "/dummy/style_02.jpg",
        },
        {
          id: "img-3",
          file: new File([], "style_03.jpg"),
          url: "/dummy/style_03.jpg",
        },
      ]);
    }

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

  const durationOptions = useMemo(
    () => Array.from({ length: 10 }, (_, i) => 30 * (i + 1)),
    [],
  );

  const addImages = (files: File[]) => {
    if (files.length === 0) return;
    setDirty(true);
    setImages((prev) => [
      ...prev,
      ...files.map((file) => ({
        id: crypto.randomUUID(),
        file,
        url: URL.createObjectURL(file),
      })),
    ]);
  };

  const removeImage = (id: string) => {
    setDirty(true);
    setImages((prev) => {
      const target = prev.find((x) => x.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((x) => x.id !== id);
    });
  };

  const moveImageByDrag = (from: number, to: number) => {
    if (from === to) return;
    setDirty(true);
    setImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const removeSetMenu = (id: string) => {
    update(
      "setMenus",
      form.setMenus.filter((m) => m.id !== id),
    );
  };

  const moveSetMenuByDrag = (from: number, to: number) => {
    if (from === to) return;

    const next = [...form.setMenus];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);

    update("setMenus", next);
  };

  const handleClose = () => {
    if (dirty) {
      setOpenCloseConf(true);
    } else {
      router.push("../menu");
    }
  };

  const handleDelete = () => {
    setOpenDeleteConf(true);
  };

  return (
    <>
      {toastMessage && (
        <CommonToast
          message={toastMessage}
          onClose={() => setToastMessage(null)}
        />
      )}
      <div className="page-content gap-6">
        <div className="list-title-row">
          <div className="icon-square" />
          <h2 className="list-title">サロンメニュー登録</h2>
        </div>

        <div className="card p-8 text-m-medium">
          <div className="flex items-center gap-3 pb-2">
            <div className="icon-square" />
            <div className="text-m-bold">メインメニュー設定</div>
          </div>

          <div className="grid gap-y-6 pt-6">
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

              <div className="flex flex-col gap-4">
                {Object.entries(MENU_TAG_GROUPS).map(([groupName, tags]) => (
                  <div key={groupName}>
                    <div className="text-s-medium text-gray-500 mb-2">
                      {groupName}
                    </div>

                    <div className="flex gap-3 flex-wrap">
                      {tags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          className={`px-4 py-2 border rounded text-s-medium transition ${
                            form.tags.includes(tag)
                              ? "bg-gray-200 border-gray-500 text-gray-800 font-medium"
                              : "bg-white border-gray-300 text-gray-500"
                          }`}
                          onClick={() =>
                            update(
                              "tags",
                              form.tags.includes(tag)
                                ? form.tags.filter((t) => t !== tag)
                                : [...form.tags, tag],
                            )
                          }
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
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
                value={form.duration || "60分"}
                onChange={(e) => update("duration", e.target.value)}
              >
                {durationOptions.map((min) => (
                  <option key={min} value={`${min}分`}>
                    {min}分
                  </option>
                ))}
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
                <label className="border border-dashed rounded-md p-6 text-center text-gray-400 cursor-pointer hover:bg-gray-50">
                  <div className="text-m-medium text-gray-500">
                    ファイルをアップロード（jpg, png, webp）
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []);
                      addImages(files);
                      e.currentTarget.value = "";
                    }}
                  />
                </label>

                {/* ファイル名一覧 */}
                {images.length > 0 && (
                  <div className="grid gap-2">
                    {images.map((img, i) => (
                      <div key={img.id}>
                        <div
                          className="flex items-center justify-between gap-4 px-3 py-2 border rounded-md bg-white"
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => {
                            if (dragIndex !== null) {
                              moveImageByDrag(dragIndex, i);
                              setDragIndex(null);
                            }
                          }}
                        >
                          <div className="text-gray-700">{img.file.name}</div>

                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              className="button-secondary button-xs"
                              onClick={() => window.open(img.url, "_blank")}
                            >
                              プレビュー
                            </button>

                            <button
                              type="button"
                              className="text-[18px] text-gray-500 hover:text-gray-700"
                              aria-label="削除"
                              onClick={() => removeImage(img.id)}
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
                      </div>
                    ))}
                  </div>
                )}

                {images.length === 0 && (
                  <div className="text-s-medium text-gray-400">
                    ※ 画像が未登録です
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-[200px_1fr] items-start">
              <div className="pl-2 text-gray-600 pt-2">メニューの注意事項</div>
              <textarea
                className="input h-28"
                value={form.notice}
                placeholder={!isEdit ? "メニューの確認事項を入力" : undefined}
                onChange={(e) => update("notice", e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="card p-8 text-m-medium">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="icon-square" />
              <div className="text-m-bold">セットメニュー設定</div>
            </div>
            <button
              type="button"
              className="button-secondary button-xs"
              onClick={() => {
                sessionStorage.setItem(
                  "currentSetMenus",
                  JSON.stringify(form.setMenus),
                );
                router.push("./register/setmenu");
              }}
            >
              セットメニュー検索
            </button>
          </div>

          <div className="grid gap-y-1 pt-3">
            <div className="border border-gray-300 rounded-md bg-white px-6 py-3">
              <div className="grid grid-cols-[1fr_1fr_1fr_120px] items-center py-2">
                <div className="font-medium text-gray-700">サロン名</div>
                <div className="font-medium text-gray-700">メニュー名</div>
                <div className="font-medium text-gray-700">メニュー料金</div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    className="button-secondary button-xs"
                    onClick={() => {
                      sessionStorage.setItem(
                        "currentSetMenus",
                        JSON.stringify(form.setMenus),
                      );
                      router.push("./register/setmenu");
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
                    className="grid grid-cols-[1fr_1fr_1fr_120px] items-center py-3 px-4 text-m-medium hover:bg-gray-50"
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
                    <div>¥4,500</div>

                    <div className="flex justify-end items-center gap-8">
                      <button
                        type="button"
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

        <CommonCloseConf
          isOpen={openCloseConf}
          onCancel={() => setOpenCloseConf(false)}
          onExit={() => {
            setOpenCloseConf(false);
            router.push("../menu");
          }}
        />

        <CommonDeleteConf
          isOpen={openDeleteConf}
          onCancel={() => setOpenDeleteConf(false)}
          onDelete={() => {
            deleteMenu(form.id);
            sessionStorage.setItem(
              "toast",
              JSON.stringify({ message: "削除しました" }),
            );
            setOpenDeleteConf(false);
            router.push("../menu");
          }}
        />

        <CommonErrorModal
          isOpen={openErrorModal}
          messages={errorMessages}
          onClose={() => setOpenErrorModal(false)}
        />
      </div>
    </>
  );
}
