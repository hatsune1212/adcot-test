"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CommonCloseConf from "@/components/common/modal/CommonCloseConf";
import { searchSetMenus } from "@/actions/salon/menu";
import type { SetMenuListItem } from "@/actions/salon/types";
import { PREFECTURES } from "@/constants/prefectures";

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

  const [checkedIds, setCheckedIds] = useState<number[]>([]);
  const hasChecked = checkedIds.length >= 0;
  const [dirty, setDirty] = useState(false);
  const [openCloseConf, setOpenCloseConf] = useState(false);

  const sanitizeNumberInput = (value: string) => value.replace(/[^\d]/g, "");

  const toggleCheck = (id: number) => {
    setDirty(true);
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
    );
  };

  const [selectionStatus, setSelectionStatus] = useState<
    "all" | "checked" | "unchecked"
  >("all");

  const [menus, setMenus] = useState<SetMenuListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const filteredMenus = useMemo<SetMenuListItem[]>(() => {
    let list = menus;

    if (selectionStatus === "checked") {
      list = list.filter((m) => checkedIds.includes(m.id));
    }
    if (selectionStatus === "unchecked") {
      list = list.filter((m) => !checkedIds.includes(m.id));
    }

    return list;
  }, [menus, checkedIds, selectionStatus]);

  useEffect(() => {
    const raw = sessionStorage.getItem("currentSetMenus");
    if (!raw) return;

    const existing = JSON.parse(raw) as {
      id: number;
      salonName: string;
      menuName: string;
    }[];

    setCheckedIds(existing.map((m) => m.id));
  }, []);

  useEffect(() => {
    if (!hasSearched) return;

    const load = async () => {
      setLoading(true);
      const response = await searchSetMenus({
        prefecture: condition.prefecture || undefined,
        salonName: condition.salonName || undefined,
        menuName: condition.menuName || undefined,
        minPrice: condition.minPrice ? Number(condition.minPrice) : undefined,
        maxPrice: condition.maxPrice ? Number(condition.maxPrice) : undefined,
        excludeMenuIds: [],
      });
      setLoading(false);

      if (response.code !== 200 || !response.data) {
        alert(response.message ?? "セットメニューの取得に失敗しました。");
        return;
      }
      setMenus(response.data);
    };

    load();
  }, [condition, hasSearched]);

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
                <option key={p.value} value={p.value}>
                  {p.label}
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
                onChange={(e) =>
                  setMinPriceInput(sanitizeNumberInput(e.target.value))
                }
                placeholder="金額を入力"
              />
              <span className="text-gray-500">から</span>
              <input
                className="input w-48"
                value={maxPriceInput}
                onChange={(e) =>
                  setMaxPriceInput(sanitizeNumberInput(e.target.value))
                }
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
              setHasSearched(true);
              setCondition({
                prefecture: prefectureInput,
                salonName: salonNameInput,
                menuName: menuNameInput,
                minPrice: minPriceInput,
                maxPrice: maxPriceInput,
              });
            }}
          >
            検索
          </button>

          <button
            className="button-secondary px-8"
            onClick={() => {
              setHasSearched(false);
              setMenus([]);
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

        {hasSearched && loading && (
          <div className="text-center text-gray-400 py-6">
            読み込み中...
          </div>
        )}

        {!hasSearched && !loading && (
          <div className="text-center text-gray-400 py-6">
            条件を入力して「検索」を押してください
          </div>
        )}

        {hasSearched && !loading &&
          filteredMenus.map((m, i) => (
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

                <div>{m.salonName}</div>
                <div>{m.menuName}</div>
                <div className="text-right">
                  {m.price != null ? `¥ ${m.price.toLocaleString()}` : "—"}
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

        {hasSearched && !loading && filteredMenus.length === 0 && (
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
              setOpenCloseConf(true);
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
                salonName: m.salonName,
                menuName: m.menuName,
                price: m.price ?? null,
              }));
            sessionStorage.setItem(
              "selectedSetMenus",
              JSON.stringify(selected),
            );
            sessionStorage.setItem(
              "toast",
              JSON.stringify({ message: "セットメニューを追加しました" }),
            );

            router.back();
          }}
        >
          追加
        </button>
      </div>

      <CommonCloseConf
        isOpen={openCloseConf}
        onCancel={() => setOpenCloseConf(false)}
        onExit={() => {
          setOpenCloseConf(false);
          router.back();
        }}
      />
    </div>
  );
}
