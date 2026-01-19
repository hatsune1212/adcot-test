"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DUMMY_SET_MENUS } from "../../_utils/menuStorage";
import type { SetMenu, SetMenuDetail } from "../../_utils/menuStorage";

const PREFECTURES = [
  "東京都",
  "神奈川県",
  "千葉県",
  "埼玉県",
  "大阪府",
  "愛知県",
];

export default function SetMenuRegisterPage() {
  const router = useRouter();
  const [prefectureInput, setPrefectureInput] = useState("");
  const [salonNameInput, setSalonNameInput] = useState("");
  const [menuNameInput, setMenuNameInput] = useState("");
  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");
  const [condition, setCondition] = useState({
    prefecture: "",
    salonName: "",
    menuName: "",
    minPrice: "",
    maxPrice: "",
  });

  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const hasChecked = checkedIds.length > 0;
  const [dirty, setDirty] = useState(false);
  const [searched, setSearched] = useState(false);

  const [confirm, setConfirm] = useState<{
    message: string;
    onConfirm: (() => void) | null;
  }>({ message: "", onConfirm: null });

  const openConfirmModal = (message: string, onConfirm: () => void) => {
    setConfirm({ message, onConfirm });
  };

  const toggleCheck = (id: string) => {
    setDirty(true);
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
    );
  };

  const [selectionStatus, setSelectionStatus] = useState<
    "all" | "checked" | "unchecked"
  >("all");

  const baseMenus = useMemo<SetMenu[]>(() => {
    return DUMMY_SET_MENUS.map((m) => ({
      id: m.id,
      salon: {
        name: m.salon.name,
        prefecture: m.salon.prefecture,
      },
      menu: {
        name: m.menu.name,
        price: m.menu.price,
      },
      period: m.period,
    }));
  }, []);

  const filteredMenus = useMemo<SetMenu[]>(() => {
    let list = baseMenus;

    if (selectionStatus === "checked") {
      list = list.filter((m) => checkedIds.includes(m.id));
    }
    if (selectionStatus === "unchecked") {
      list = list.filter((m) => !checkedIds.includes(m.id));
    }

    return list.filter((m) => {
      if (condition.prefecture && m.salon.prefecture !== condition.prefecture)
        return false;
      if (condition.salonName && !m.salon.name.includes(condition.salonName))
        return false;
      if (condition.menuName && !m.menu.name.includes(condition.menuName))
        return false;
      if (condition.minPrice && m.menu.price < Number(condition.minPrice))
        return false;
      if (condition.maxPrice && m.menu.price > Number(condition.maxPrice))
        return false;
      return true;
    });
  }, [baseMenus, condition, checkedIds, selectionStatus]);

  useEffect(() => {
    const raw = sessionStorage.getItem("currentSetMenus");
    if (!raw) return;

    const existing = JSON.parse(raw) as {
      id: string;
      salonName: string;
      menuName: string;
    }[];

    setCheckedIds(existing.map((m) => m.id));
  }, []);

  return (
    <div className="page-content gap-6">
      <div className="list-title-row">
        <div className="icon-square" />
        <h2 className="list-title">セットメニュー選択</h2>
      </div>

      <div className="card p-6 grid gap-6 text-m-medium">
        <div className="font-medium">セットメニュー検索</div>

        <div className="grid grid-cols-[200px_1fr_1fr] gap-8">
          <div>
            <div className="mb-1 text-gray-600">都道府県</div>
            <select
              className="input w-full"
              value={prefectureInput}
              onChange={(e) => setPrefectureInput(e.target.value)}
            >
              <option value="">都道府県を選択</option>
              {PREFECTURES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1 text-gray-600">サロン名</div>
            <input
              className="input w-full"
              value={salonNameInput}
              onChange={(e) => setSalonNameInput(e.target.value)}
              placeholder="サロン名を入力"
            />
          </div>

          <div>
            <div className="mb-1 text-gray-600">メニュー名</div>
            <input
              className="input w-full"
              value={menuNameInput}
              onChange={(e) => setMenuNameInput(e.target.value)}
              placeholder="メニュー名を入力"
            />
          </div>
        </div>

        <div className="grid grid-cols-[520px_1fr] gap-12 items-start">
          <div>
            <div className="mb-1 text-gray-600">メニュー料金</div>
            <div className="flex items-center gap-3">
              <input
                className="input w-48"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                placeholder="金額を入力"
              />
              <span className="text-gray-500">から</span>
              <input
                className="input w-48"
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                placeholder="金額を入力"
              />
            </div>
          </div>

          <div>
            <div className="mb-2 text-gray-600">選択状態</div>
            <div className="flex items-center gap-6">
              {[
                { label: "すべて", value: "all" },
                { label: "選択のみ", value: "checked" },
                { label: "未選択のみ", value: "unchecked" },
              ].map((o) => (
                <label key={o.value} className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={selectionStatus === o.value}
                    onChange={() => setSelectionStatus(o.value as any)}
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-center pt-2 gap-3">
          <button
            className="button-primary px-8"
            onClick={() => {
              setCondition({
                prefecture: prefectureInput,
                salonName: salonNameInput,
                menuName: menuNameInput,
                minPrice: minPriceInput,
                maxPrice: maxPriceInput,
              });
              setSearched(true);
            }}
          >
            検索
          </button>

          <button
            className="button-secondary px-8"
            onClick={() => {
              setPrefectureInput("");
              setSalonNameInput("");
              setMenuNameInput("");
              setMinPriceInput("");
              setMaxPriceInput("");
              setCondition({
                prefecture: "",
                salonName: "",
                menuName: "",
                minPrice: "",
                maxPrice: "",
              });
            }}
          >
            クリア
          </button>
        </div>
      </div>

      <div className="card p-6 text-m-medium">
        <div className="font-medium mb-3">他サロンメニュー一覧</div>

        <div className="grid grid-cols-[60px_1fr_1fr_160px_200px_100px] items-center px-6 text-gray-600">
          <div className="flex justify-center">
            <input
              type="checkbox"
              checked={
                filteredMenus.length > 0 &&
                filteredMenus.every((m) => checkedIds.includes(m.id))
              }
              onChange={() => {
                const ids = filteredMenus.map((m) => m.id);
                const allChecked = ids.every((id) => checkedIds.includes(id));

                setCheckedIds((prev) =>
                  allChecked
                    ? prev.filter((id) => !ids.includes(id))
                    : Array.from(new Set([...prev, ...ids])),
                );
              }}
            />
          </div>
          <div>サロン名</div>
          <div>メニュー名</div>
          <div className="text-right">金額</div>
          <div className="text-center">掲載期間</div>
          <div />
        </div>

        <div className="section-divider--tight" />

        {filteredMenus.map((m, i) => (
          <div key={m.id}>
            <div
              className="grid grid-cols-[60px_1fr_1fr_160px_200px_100px] items-center py-2 px-6 cursor-pointer hover:bg-gray-50"
              onClick={() => toggleCheck(m.id)}
            >
              <div
                className="flex justify-center"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={checkedIds.includes(m.id)}
                  onChange={() => toggleCheck(m.id)}
                />
              </div>

              <div>{m.salon.name}</div>
              <div>{m.menu.name}</div>
              <div className="text-right">
                ¥ {m.menu.price.toLocaleString()}
              </div>
              <div className="text-center">{m.period}</div>
              <div className="flex justify-center">
                <button
                  type="button"
                  className="button-secondary button-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`./setmenu/${m.id}`);
                  }}
                >
                  詳細
                </button>
              </div>
            </div>

            {i !== filteredMenus.length - 1 && (
              <div className="section-divider--tight" />
            )}
          </div>
        ))}

        {filteredMenus.length === 0 && (
          <div className="text-center text-gray-400 py-6">
            該当するメニューがありません
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <button
          className="button-secondary px-6"
          disabled={!hasChecked}
          onClick={() => {
            if (dirty) {
              openConfirmModal("変更内容があります。閉じますか？", () =>
                router.back(),
              );
            } else {
              router.back();
            }
          }}
        >
          閉じる
        </button>

        <button
          className="button-primary px-6"
          disabled={!hasChecked}
          onClick={() => {
            const selected = filteredMenus
              .filter((m) => checkedIds.includes(m.id))
              .map((m) => ({
                id: m.id,
                salonName: m.salon.name,
                menuName: m.menu.name,
              }));
            sessionStorage.setItem(
              "selectedSetMenus",
              JSON.stringify(selected),
            );

            router.back();
          }}
        >
          追加
        </button>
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
