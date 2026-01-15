"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Menu = {
  id: string;
  salonName: string;
  menuName: string;
  prefecture: string;
  price: number;
  period: string;
};

const DUMMY_MENUS: Menu[] = [
  {
    id: "S001",
    salonName: "サロンA",
    menuName: "カット＋カラー",
    prefecture: "東京都",
    price: 4500,
    period: "2025/01/01〜2025/12/31",
  },
  {
    id: "S002",
    salonName: "サロンB",
    menuName: "トリートメント",
    prefecture: "神奈川県",
    price: 6000,
    period: "2025/01/01〜2025/12/31",
  },
  {
    id: "S003",
    salonName: "サロンC",
    menuName: "パーマ",
    prefecture: "大阪府",
    price: 8000,
    period: "2025/01/01〜2025/12/31",
  },
  {
    id: "S004",
    salonName: "サロンD",
    menuName: "縮毛矯正",
    prefecture: "東京都",
    price: 12000,
    period: "2025/01/01〜2025/12/31",
  },
];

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
  const [dirty, setDirty] = useState(false);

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
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  };

  const filteredMenus = useMemo(() => {
    return DUMMY_MENUS.filter((m) => {
      if (condition.prefecture && m.prefecture !== condition.prefecture)
        return false;
      if (condition.salonName && !m.salonName.includes(condition.salonName))
        return false;
      if (condition.menuName && !m.menuName.includes(condition.menuName))
        return false;
      if (condition.minPrice && m.price < Number(condition.minPrice))
        return false;
      if (condition.maxPrice && m.price > Number(condition.maxPrice))
        return false;
      return true;
    });
  }, [condition]);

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

        <div className="grid grid-cols-[200px_1fr_1fr_280px] gap-8 items-end">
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

          <div>
            <div className="mb-1 text-gray-600">金額</div>
            <div className="flex items-center gap-3">
              <input
                className="input w-28"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                placeholder="下限"
              />
              <span className="text-gray-500">〜</span>
              <input
                className="input w-28"
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                placeholder="上限"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-center pt-2 gap-3">
          <button
            className="button-primary px-8"
            onClick={() =>
              setCondition({
                prefecture: prefectureInput,
                salonName: salonNameInput,
                menuName: menuNameInput,
                minPrice: minPriceInput,
                maxPrice: maxPriceInput,
              })
            }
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

        <div className="grid grid-cols-[60px_1fr_1fr_160px_200px] items-center px-6 text-gray-600">
          <div />
          <div>サロン名</div>
          <div>メニュー名</div>
          <div className="text-right">金額</div>
          <div className="text-center">掲載期間</div>
        </div>

        <div className="section-divider--tight" />

        {filteredMenus.map((m, i) => (
          <div key={m.id}>
            <div
              className="grid grid-cols-[60px_1fr_1fr_160px_200px] items-center py-2.5 px-6 cursor-pointer hover:bg-gray-50"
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

              <div>{m.salonName}</div>
              <div>{m.menuName}</div>
              <div className="text-right">¥ {m.price.toLocaleString()}</div>
              <div className="text-center">{m.period}</div>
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
          onClick={() => {
            if (dirty) {
              openConfirmModal("変更内容があります。閉じますか？", () =>
                router.back()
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
          onClick={() => {
            const selected = filteredMenus
              .filter((m) => checkedIds.includes(m.id))
              .map((m) => ({
                id: m.id,
                salonName: m.salonName,
                menuName: m.menuName,
              }));

            sessionStorage.setItem(
              "selectedSetMenus",
              JSON.stringify(selected)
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
