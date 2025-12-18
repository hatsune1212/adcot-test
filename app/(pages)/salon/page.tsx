"use client";

import { useMemo, useState } from "react";
import BottomNav from "../../components/BottomNav";
import CategoryTabs from "../../components/CategoryTabs";
import { useRouter } from "next/navigation";

type MenuKey = string;

const categories = ["ヘア", "ネイル", "まつ毛", "リラク", "エステ"];

const menuItems: MenuKey[] = [
  "カット",
  "カラー",
  "パーマ",
  "縮毛矯正",
  "エクステ",
  "トリートメント",
  "ヘッドスパ",
  "ヘアセット",
  "着付け",
  "その他",
];

const dateOptions = [
  { key: "today", label: "今日", offset: 0 },
  { key: "tomorrow", label: "明日", offset: 1 },
  { key: "dayAfter", label: "明後日", offset: 2 },
  { key: "custom", label: "日付選択", offset: null },
];

type DateKey = (typeof dateOptions)[number]["key"];

export default function SalonPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>(
    categories[0]
  );
  const [salonName, setSalonName] = useState("");
  const [station, setStation] = useState("");
  const [selectedDateKey, setSelectedDateKey] = useState<DateKey>("today");
  const [customDate, setCustomDate] = useState("");
  const [selectedMenus, setSelectedMenus] = useState<string[]>([]);

  const dateMap = useMemo(() => {
    const formatter = new Intl.DateTimeFormat("ja-JP", {
      month: "numeric",
      day: "numeric",
    });

    return dateOptions.reduce<
      Record<DateKey, { label: string; value: string }>
    >((acc, option) => {
      if (option.offset === null) {
        acc[option.key] = { label: option.label, value: "--/--" };
        return acc;
      }
      const date = new Date();
      date.setDate(date.getDate() + option.offset);
      acc[option.key] = { label: option.label, value: formatter.format(date) };
      return acc;
    }, {} as Record<DateKey, { label: string; value: string }>);
  }, []);

  const handleDateSelect = (key: DateKey) => {
    if (key === "custom") {
      const value = window.prompt("日付を入力してください（例: 12/25）");
      if (value) {
        setCustomDate(value);
        setSelectedDateKey("custom");
      }
      return;
    }
    setSelectedDateKey(key);
    setCustomDate("");
  };

  const handleMenuToggle = (menu: string) => {
    setSelectedMenus((prev) =>
      prev.includes(menu)
        ? prev.filter((item) => item !== menu)
        : [...prev, menu]
    );
  };

  const handleClear = () => {
    setSalonName("");
    setStation("");
    setSelectedMenus([]);
    setSelectedCategory(categories[0]);
    setSelectedDateKey("today");
    setCustomDate("");
  };

  const handleSearch = () => {
    const payload = {
      category: selectedCategory,
      salonName,
      station,
      dateKey: selectedDateKey,
      dateDisplay:
        selectedDateKey === "custom"
          ? customDate || ""
          : dateMap[selectedDateKey].value,
      menus: selectedMenus,
    };
    console.log("search payload", payload);
    router.push("/salon/search_result");
  };

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <CategoryTabs
            categories={categories}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />

          <section className="card">
            <div className="field">
              <label className="text-m-bold" htmlFor="salonName">
                サロン名
              </label>
              <input
                id="salonName"
                className="input placeholder:text-[12px]"
                type="text"
                placeholder="例）adcot"
                value={salonName}
                onChange={(event) => setSalonName(event.target.value)}
              />
            </div>

            <div className="field">
              <div className="text-m-bold">日付</div>
              <div className="grid grid-cols-4 gap-1">
                {dateOptions.map((option) => {
                  const isActive = selectedDateKey === option.key;
                  const subLabel =
                    option.key === "custom"
                      ? customDate || "日付を指定"
                      : dateMap[option.key].value;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      className={[
                        isActive ? "button-primary" : "button-secondary",
                        "flex flex-col gap-1 px-1.5 py-2.5",
                      ].join(" ")}
                      onClick={() => handleDateSelect(option.key)}
                    >
                      <span className="text-m-bold">
                        {option.key === "custom"
                          ? `${option.label}`
                          : option.label}
                      </span>
                      <span className="text-m-medium opacity-90">
                        {subLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field">
              <label className="text-m-bold" htmlFor="station">
                駅
              </label>
              <input
                id="station"
                className="input placeholder:text-[12px]"
                type="text"
                placeholder="例）東京駅"
                value={station}
                onChange={(event) => setStation(event.target.value)}
              />
            </div>

            <div className="field">
              <div className="text-m-bold">メニュー</div>
              <div className="select-grid">
                {menuItems.map((menu) => {
                  const isSelected = selectedMenus.includes(menu);
                  return (
                    <button
                      key={menu}
                      type="button"
                      className={
                        isSelected ? "button-primary" : "button-secondary"
                      }
                      onClick={() => handleMenuToggle(menu)}
                    >
                      {menu}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="action-row">
              <button
                type="button"
                className="button-secondary"
                onClick={handleClear}
              >
                クリア
              </button>
              <button
                type="button"
                className="button-primary action-main "
                onClick={handleSearch}
              >
                検索する
              </button>
            </div>
          </section>
        </div>
      </div>

      <BottomNav activeKey="search" />
    </div>
  );
}
