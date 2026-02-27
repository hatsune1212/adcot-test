"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import CommonToast from "@/components/common/toast/CommonToast";
import { CATEGORY_MENUS, type CategoryKey } from "@/shared/categories";
import { getSalonAccount } from "@/actions/salon/account";
import {
  getSalonMenuDetail,
  saveSalonMenu,
  deleteSalonMenu,
} from "@/actions/salon/menu";
import CommonCloseConf from "@/components/common/modal/CommonCloseConf";
import CommonDeleteConf from "@/components/common/modal/CommonDeleteConf";
import CommonErrorModal from "@/components/common/modal/CommonErrorModal";

type MenuImage = {
  id: string;
  file: File;
  url: string;
};

type MenuForm = {
  id?: number;
  isPublic: boolean;
  name: string;
  price: string;
  duration: string;
  description: string;
  notice: string;
  tags: string[];
  setMenus: {
    id: number;
    salonName: string;
    menuName: string;
    price: number | null;
  }[];
};

const createEmptyMenu = (): MenuForm => ({
  id: undefined,
  isPublic: true,
  name: "",
  tags: [],
  price: "",
  duration: "",
  description: "",
  notice: "",
  setMenus: [],
});

const parsePrice = (value: string) => {
  const normalized = value.replace(/,/g, "").trim();
  if (!normalized) return null;
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
};

const parseDurationMin = (value: string) => {
  const match = value.match(/\d+/);
  if (!match) return null;
  const num = Number(match[0]);
  return Number.isFinite(num) ? num : null;
};

const sanitizeNumberInput = (value: string) => value.replace(/[^\d]/g, "");

function MenuRegisterContent() {
  const router = useRouter();
  const params = useSearchParams();

  const menuIdParam = params.get("id");
  const menuId = menuIdParam ? Number(menuIdParam) : null;
  const isEdit = Number.isInteger(menuId) && menuId !== null;
  const draftKey = isEdit && menuId ? `menuDraft:${menuId}` : "menuDraft:new";

  const [form, setForm] = useState<MenuForm>(() => {
    const base = createEmptyMenu();
    return {
      ...base,
      isPublic: false,
      duration: base.duration && base.duration !== "" ? base.duration : "60分",
    };
  });

  const [dirty, setDirty] = useState(false);

  // 画像（Fileを保持するため、MenuForm.images とは別で状態管理）
  const [images, setImages] = useState<MenuImage[]>([]);
  const [picture, setPicture] = useState("");

  // DnD
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const [shopCategories, setShopCategories] = useState<CategoryKey[]>([]);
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

  const persistDraft = () => {
    if (typeof window === "undefined") return;
    sessionStorage.setItem(draftKey, JSON.stringify(form));
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!dirty) return;
    sessionStorage.setItem(draftKey, JSON.stringify(form));
  }, [draftKey, form, dirty]);

  const handleSave = async () => {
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

    const response = await saveSalonMenu({
      id: isEdit && menuId ? menuId : undefined,
      isPublic: form.isPublic,
      name: form.name.trim(),
      price: parsePrice(form.price),
      durationMin: parseDurationMin(form.duration ?? ""),
      description: form.description?.trim() || null,
      notice: form.notice?.trim() || null,
      tags: form.tags,
      setMenuIds: form.setMenus.map((m) => m.id),
      picture: images[0]?.file?.name || picture.trim() || null,
    });

    if (response.code !== 200 || !response.data) {
      alert(response.message ?? "保存に失敗しました。");
      return;
    }

    sessionStorage.removeItem(draftKey);
    sessionStorage.setItem(
      "toast",
      JSON.stringify({ message: "保存しました" }),
    );

    router.push("../menu");
  };

  const initializedRef = useRef(false);

  useEffect(() => {
    const load = async () => {
      const response = await getSalonAccount();
      if (response.code === 200 && response.data) {
        setShopCategories(response.data.types);
      }
    };
    load();
  }, []);

  const MENU_TAG_GROUPS = useMemo(() => {
    if (shopCategories.length === 0) {
      return CATEGORY_MENUS;
    }
    return Object.fromEntries(
      Object.entries(CATEGORY_MENUS).filter(([key]) =>
        shopCategories.includes(key as CategoryKey),
      ),
    ) as Record<CategoryKey, string[]>;
  }, [shopCategories]);

  useEffect(() => {
    if (!isEdit || menuId == null) return;
    if (initializedRef.current) return;

    const load = async () => {
      if (typeof window !== "undefined") {
        const draftRaw = sessionStorage.getItem(draftKey);
        if (draftRaw) {
          const draft = JSON.parse(draftRaw) as MenuForm;
          if (draft.id === menuId) {
            setForm(draft);
            initializedRef.current = true;
            return;
          }
          sessionStorage.removeItem(draftKey);
        }
      }

      const response = await getSalonMenuDetail(menuId);
      if (response.code !== 200 || !response.data) {
        alert(response.message ?? "メニューの取得に失敗しました。");
        initializedRef.current = true;
        return;
      }

      setForm({
        id: response.data.id,
        isPublic: response.data.isPublic,
        name: response.data.name ?? "",
        price:
          response.data.price != null ? String(response.data.price) : "",
        duration:
          response.data.durationMin != null
            ? `${response.data.durationMin}分`
            : "",
        description: response.data.description ?? "",
        notice: response.data.notice ?? "",
        tags: response.data.tags ?? [],
        setMenus: response.data.setMenus.map((m) => ({
          id: m.id,
          salonName: m.salonName,
          menuName: m.menuName,
          price: m.price ?? null,
        })),
      });

      setPicture(response.data.picture ?? "");
      if (response.data.picture) {
        const nameFromUrl =
          response.data.picture.split("/").pop() ?? "menu_image";
        setImages([
          {
            id: "existing",
            file: new File([], nameFromUrl),
            url: response.data.picture,
          },
        ]);
      } else {
        setImages([]);
      }
      initializedRef.current = true;
    };

    load();
  }, [menuId]);

  useEffect(() => {
    if (isEdit || initializedRef.current) return;
    if (typeof window === "undefined") return;
    const draftRaw = sessionStorage.getItem(draftKey);
    if (draftRaw) {
      const draft = JSON.parse(draftRaw) as MenuForm;
      if (!draft.id) {
        setForm(draft);
        initializedRef.current = true;
      } else {
        sessionStorage.removeItem(draftKey);
      }
    }
  }, [draftKey, isEdit]);

  useEffect(() => {
    const raw = sessionStorage.getItem("selectedSetMenus");
    if (!raw) return;

    const selected = JSON.parse(raw) as {
      id: number;
      salonName: string;
      menuName: string;
      price: number | null;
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
      const next = prev.filter((x) => x.id !== id);
      if (next.length === 0) setPicture("");
      return next;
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

  const removeSetMenu = (id: number) => {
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
                  onChange={(e) =>
                    update("price", sanitizeNumberInput(e.target.value))
                  }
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
                persistDraft();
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
                    <div>
                      {m.price != null ? `¥${m.price.toLocaleString("ja-JP")}` : "—"}
                    </div>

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
            sessionStorage.removeItem(draftKey);
            setOpenCloseConf(false);
            router.push("../menu");
          }}
        />

        <CommonDeleteConf
          isOpen={openDeleteConf}
          onCancel={() => setOpenDeleteConf(false)}
          onDelete={async () => {
            if (!form.id) return;
            const response = await deleteSalonMenu(form.id);
            if (response.code !== 200) {
              alert(response.message ?? "削除に失敗しました。");
              return;
            }
            sessionStorage.removeItem(draftKey);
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

export default function MenuRegisterPage() {
  return (
    <Suspense fallback={<div className="text-center p-10">Loading...</div>}>
      <MenuRegisterContent />
    </Suspense>
  )
}
