"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import BottomNav from "../_components/BottomNav";
import CategoryTabs from "../_components/CategoryTabs";
import { useRouter } from "next/navigation";
import { Calendar, Search, X } from "lucide-react";
import {
  CATEGORY_TABS,
  CATEGORY_MENUS,
  CategoryKey,
} from "@/shared/categories";
import {
  searchFreewordSuggestions,
  type FreewordSuggestion,
} from "@/actions/user/search";

const dateOptions = [
  { key: "today", label: "今日", offset: 0 },
  { key: "tomorrow", label: "明日", offset: 1 },
  { key: "dayAfter", label: "明後日", offset: 2 },
  { key: "custom", label: "日付選択", offset: null },
];

type DateKey = (typeof dateOptions)[number]["key"];

export default function SalonPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>("ヘア");
  const menuItems = CATEGORY_MENUS[selectedCategory];
  const [salonName, setSalonName] = useState("");
  const [suggestions, setSuggestions] = useState<FreewordSuggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const freewordRef = useRef<HTMLDivElement | null>(null);
  const salonNameInputRef = useRef<HTMLInputElement | null>(null);
  const [station, setStation] = useState("");
  const [selectedDateKey, setSelectedDateKey] = useState<DateKey | null>(null);
  const [customDate, setCustomDate] = useState("");
  const [selectedMenus, setSelectedMenus] = useState<string[]>([]);
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [isStationModalOpen, setIsStationModalOpen] = useState(false);
  const [stationKeyword, setStationKeyword] = useState("");
  const stations = [
    "東京",
    "東京国際クルーズターミナル",
    "東京テレポート",
    "羽田空港第2ターミナル（東京モノレール）",
    "羽田空港第1ターミナル（東京モノレール）",
  ];
  const handleStationSelect = (name: string) => {
    setStation(name);
    setIsStationModalOpen(false);
    setStationKeyword("");
  };

  useEffect(() => {
    const keyword = salonName.trim();
    if (!keyword) {
      setSuggestions([]);
      setLoadingSuggestions(false);
      return;
    }

    let active = true;
    setLoadingSuggestions(true);
    const timer = setTimeout(async () => {
      const response = await searchFreewordSuggestions({
        keyword,
        limit: 8,
      });
      if (!active) return;

      if (response.code === 200 && response.data) {
        setSuggestions(response.data);
      } else {
        setSuggestions([]);
      }
      setLoadingSuggestions(false);
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [salonName]);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (freewordRef.current && !freewordRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const dateMap = useMemo(() => {
    const formatter = new Intl.DateTimeFormat("ja-JP", {
      month: "numeric",
      day: "numeric",
    });

    return dateOptions.reduce<
      Record<DateKey, { label: string; value: string }>
    >(
      (acc, option) => {
        if (option.offset === null) {
          acc[option.key] = { label: option.label, value: "--/--" };
          return acc;
        }
        const date = new Date();
        date.setDate(date.getDate() + option.offset);
        acc[option.key] = {
          label: option.label,
          value: formatter.format(date),
        };
        return acc;
      },
      {} as Record<DateKey, { label: string; value: string }>,
    );
  }, []);

  //日付選択モーダル
  const handleDateSelect = (key: DateKey) => {
    setSelectedDateKey(key);
    if (key !== "custom") {
      setCustomDate("");
    }
  };

  const handleCustomDatePick = (date: Date) => {
    const formatter = new Intl.DateTimeFormat("ja-JP", {
      month: "numeric",
      day: "numeric",
    });

    setCustomDate(formatter.format(date));
    setSelectedDateKey("custom");
    setIsDateModalOpen(false);
  };
  const getMonthDays = (baseDate: Date) => {
    const year = baseDate.getFullYear();
    const month = baseDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return { firstDay, daysInMonth };
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const openDateModal = () => {
    if (selectedDateKey === "custom" && customDate) {
      const [month, day] = customDate.split("/").map(Number);
      const base = new Date(today.getFullYear(), month - 1, day);
      setCalendarDate(base);
    } else {
      setCalendarDate(today);
    }
    setIsDateModalOpen(true);
  };
  //表示可能な最小／最大月を定義
  const MIN_MONTH = new Date(today.getFullYear(), today.getMonth(), 1);
  const MAX_MONTH = new Date(today.getFullYear(), today.getMonth() + 2, 1);
  const canGoPrevMonth = useMemo(() => {
    const prev = new Date(
      calendarDate.getFullYear(),
      calendarDate.getMonth() - 1,
      1,
    );
    return prev >= MIN_MONTH;
  }, [calendarDate]);

  const canGoNextMonth = useMemo(() => {
    const next = new Date(
      calendarDate.getFullYear(),
      calendarDate.getMonth() + 1,
      1,
    );
    return next <= MAX_MONTH;
  }, [calendarDate]);

  const handleMenuToggle = (menu: string) => {
    setSelectedMenus((prev) =>
      prev.includes(menu)
        ? prev.filter((item) => item !== menu)
        : [...prev, menu],
    );
  };

  const handleClear = () => {
    setSalonName("");
    setStation("");
    setSelectedMenus([]);
    setSelectedCategory("ヘア");
    setSelectedDateKey(null);
    setCustomDate("");
  };

  const handleSearch = () => {
    const params = new URLSearchParams({
      category: selectedCategory,
      salonName,
      station,
      date:
        selectedDateKey === "custom"
          ? customDate
          : selectedDateKey
            ? dateMap[selectedDateKey].value
            : "",
      menus: selectedMenus.join(","),
    });

    router.push(`/salon/search_result?${params.toString()}`);
  };
  const hasFreewordValue = salonName.trim().length > 0;

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <CategoryTabs
            categories={CATEGORY_TABS}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />

          <section className="card space-y-3">
            <div className="field">
              <label className="text-m-bold" htmlFor="salonName">
                フリーワード検索
              </label>
              <div className="freeword-search-wrap" ref={freewordRef}>
                <div
                  className={[
                    "freeword-searchbar",
                    hasFreewordValue ? "is-filled" : "is-empty",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <Search className="freeword-searchbar-left-icon" />
                  <input
                    ref={salonNameInputRef}
                    id="salonName"
                    className="freeword-searchbar-input"
                    type="text"
                    placeholder="サロン名・メニュー名で検索"
                    value={salonName}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(event) => {
                      setSalonName(event.target.value);
                      setShowSuggestions(true);
                    }}
                  />
                  {hasFreewordValue && (
                    <button
                      type="button"
                      className="freeword-searchbar-clear"
                      aria-label="入力をクリア"
                      onClick={() => {
                        setSalonName("");
                        setSuggestions([]);
                        setShowSuggestions(false);
                        setLoadingSuggestions(false);
                        salonNameInputRef.current?.focus();
                      }}
                    >
                      <X className="freeword-searchbar-clear-icon" />
                    </button>
                  )}
                </div>

                {showSuggestions && (salonName.trim() || loadingSuggestions) && (
                  <div className="freeword-suggestions">
                    {loadingSuggestions && (
                      <div className="freeword-suggestions-state">
                        候補を検索中...
                      </div>
                    )}

                    {!loadingSuggestions && suggestions.length === 0 && (
                      <div className="freeword-suggestions-state">
                        一致する候補がありません
                      </div>
                    )}

                    {!loadingSuggestions &&
                      suggestions.map((item, index) => (
                        <button
                          key={`${item.type}-${item.label}-${index}`}
                          type="button"
                          className="freeword-suggestion-item"
                          onClick={() => {
                            setSalonName(item.label);
                            setShowSuggestions(false);
                          }}
                        >
                          <div className="freeword-suggestion-title">
                            {item.label}
                          </div>
                          <div className="freeword-suggestion-meta">
                            {item.type === "salon" ? "サロン名" : "メニュー名"}
                            {item.subLabel ? ` / ${item.subLabel}` : ""}
                          </div>
                        </button>
                      ))}
                  </div>
                )}
              </div>
            </div>

            <div className="field">
              <div className="text-m-bold">日付</div>
              <div className="grid grid-cols-4 gap-1">
                {dateOptions.map((option) => {
                  const isActive = selectedDateKey === option.key;
                  const subLabel =
                    option.key === "custom"
                      ? customDate || <Calendar className="w-4 h-4 mx-auto" />
                      : dateMap[option.key].value;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      className={[
                        "button-secondary",
                        selectedDateKey === option.key && "button-selected",
                        "flex flex-col gap-1 px-1.5 py-2.5",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => {
                        handleDateSelect(option.key);
                        if (option.key === "custom") {
                          openDateModal();
                        }
                      }}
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
                最寄駅
              </label>
              <input
                id="station"
                className="input placeholder:text-[12px]"
                type="text"
                placeholder="例）東京駅"
                value={station}
                readOnly
                onClick={() => setIsStationModalOpen(true)}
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
                      className={[
                        "button-secondary",
                        selectedMenus.includes(menu) && "button-selected",
                      ]
                        .filter(Boolean)
                        .join(" ")}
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

      {isDateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-lg w-[320px] p-4">
            <div className="flex items-center justify-between mb-4">
              <button
                disabled={!canGoPrevMonth}
                onClick={() =>
                  canGoPrevMonth &&
                  setCalendarDate(
                    new Date(
                      calendarDate.getFullYear(),
                      calendarDate.getMonth() - 1,
                      1,
                    ),
                  )
                }
                className={
                  !canGoPrevMonth ? "opacity-30 cursor-not-allowed" : ""
                }
              >
                ◀
              </button>

              <div className="font-bold">
                {calendarDate.getFullYear()}年{calendarDate.getMonth() + 1}月
              </div>

              <button
                disabled={!canGoNextMonth}
                onClick={() =>
                  canGoNextMonth &&
                  setCalendarDate(
                    new Date(
                      calendarDate.getFullYear(),
                      calendarDate.getMonth() + 1,
                      1,
                    ),
                  )
                }
                className={
                  !canGoNextMonth ? "opacity-30 cursor-not-allowed" : ""
                }
              >
                ▶
              </button>
            </div>

            <div className="grid grid-cols-7 text-center text-sm mb-2">
              {["日", "月", "火", "水", "木", "金", "土"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 text-center gap-1">
              {Array.from({ length: getMonthDays(calendarDate).firstDay }).map(
                (_, i) => (
                  <div key={`empty-${i}`} />
                ),
              )}

              {Array.from(
                { length: getMonthDays(calendarDate).daysInMonth },
                (_, i) => {
                  const date = new Date(
                    calendarDate.getFullYear(),
                    calendarDate.getMonth(),
                    i + 1,
                  );
                  date.setHours(0, 0, 0, 0);

                  const isPast = date < today;
                  const isSelected =
                    selectedDateKey === "custom" &&
                    customDate ===
                      new Intl.DateTimeFormat("ja-JP", {
                        month: "numeric",
                        day: "numeric",
                      }).format(date);

                  return (
                    <button
                      key={i}
                      disabled={isPast}
                      onClick={() => handleCustomDatePick(date)}
                      className={[
                        "py-2 rounded",
                        isPast && "text-gray-300 cursor-not-allowed",
                        isSelected && "bg-blue-500 text-white",
                        !isPast && !isSelected && "hover:bg-blue-100",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {i + 1}
                    </button>
                  );
                },
              )}
            </div>

            <div className="mt-4 text-center">
              <button
                className="button-secondary"
                onClick={() => setIsDateModalOpen(false)}
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}

      {isStationModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-lg w-[340px] max-h-[80vh] flex flex-col">
            <div className="flex items-center gap-2 p-4">
              <input
                className="input flex-1"
                placeholder="駅名を入力"
                value={stationKeyword}
                onChange={(e) => setStationKeyword(e.target.value)}
                autoFocus
              />
              <button
                className="button-secondary"
                onClick={() => setIsStationModalOpen(false)}
              >
                キャンセル
              </button>
            </div>

            <div className="overflow-y-auto px-2">
              {stations
                .filter((s) => s.includes(stationKeyword))
                .map((name) => (
                  <button
                    key={name}
                    className="w-full text-left px-3 py-3 rounded-lg hover:bg-gray-50 flex gap-3"
                    onClick={() => handleStationSelect(name)}
                  >
                    <div className="icon-square" />

                    <div className="flex flex-col gap-1">
                      <div className="text-m-medium">
                        {name}
                        <div className="text-m- medium text-gray-500">
                          東京都
                        </div>
                      </div>
                    </div>
                  </button>
                ))}

              {stations.filter((s) => s.includes(stationKeyword)).length ===
                0 && (
                <div className="p-4 text-sm text-gray-400">
                  該当する駅がありません
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
