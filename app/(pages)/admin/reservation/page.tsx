"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { reservations } from "@/actions/admin/action";
import CommonToast from "../../../../components/common/toast/CommonToast";

const TABS = ["本日の予約", "先週の予約", "今週の予約", "来週の予約"] as const;
type Tab = (typeof TABS)[number];

type Status = "キャンセル" | "予約確定" | "来店済";

type Reservation = {
  id: string;
  type: string;
  salonName: string;
  customerName: string;
  menuName: string;
  startAt: Date;
  durationMin: number;
  canceled: boolean;
};

const PAGE_SIZE = 30;

const STATUS_CLASS: Record<Status, string> = {
  キャンセル: "status-cancel",
  予約確定: "status-wait",
  来店済: "status-done",
};

const startOfDay = (d: Date) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

const getWeekRange = (base: Date, offset: -1 | 0 | 1) => {
  const day = base.getDay(); // 0(日)〜6(土)
  const mondayDiff = (day + 6) % 7; // 月曜基準
  const monday = addDays(startOfDay(base), -mondayDiff + offset * 7);
  const sunday = addDays(monday, 6);
  return { from: monday, to: addDays(sunday, 1) };
};

const resolveStatus = (r: Reservation, now: Date): Status => {
  if (r.canceled) return "キャンセル";
  const endAt = new Date(r.startAt);
  endAt.setMinutes(endAt.getMinutes() + r.durationMin);
  if (now < endAt) return "予約確定";
  return "来店済";
};

const today = new Date();

const setTimeWithMinute = (base: Date, hour: number, minute: number) => {
  const d = new Date(base);
  d.setHours(hour, minute, 0, 0);
  return d;
};

const makeFixedReservations = (
  baseDate: Date,
  baseIndex: number,
): Reservation[] => {
  const types: Reservation["type"][] = [
    "メイン予約",
    "メイン予約",
    "メイン予約",
    "セット予約",
    "セット予約",
  ];
  const timePatterns = [
    { hour: 10, minute: 0 }, // 10:00
    { hour: 11, minute: 30 }, // 11:30
    { hour: 13, minute: 0 }, // 13:00
    { hour: 15, minute: 0 }, // 15:00
    { hour: 17, minute: 30 }, // 17:30
  ];

  return Array.from({ length: 5 }).map((_, i) => ({
    id: `R${String(baseIndex + i + 1).padStart(6, "0")}`,
    type: types[i],
    salonName: "銀座本店",
    customerName: ["山田花子", "佐藤太郎", "鈴木一郎", "高橋美咲", "田中健二"][
      i
    ],
    menuName: [
      "カット＋カラー＋トリートメント",
      "メンズカット＋眉カット",
      "パーマ＋カット（ロング）",
      "ヘッドスパ＋トリートメント（30分）",
      "縮毛矯正＋カット＋トリートメント（フル）",
    ][i],
    startAt: setTimeWithMinute(
      baseDate,
      timePatterns[i].hour,
      timePatterns[i].minute,
    ),
    durationMin: [60, 90, 120, 45, 180][i],
    canceled: i === 4,
  }));
};
const todayBase = startOfDay(today);
const lastWeekBase = addDays(getWeekRange(today, -1).from, 1); // 火曜
const thisWeekBase = addDays(getWeekRange(today, 0).from, 2); // 水曜
const nextWeekBase = addDays(getWeekRange(today, 1).from, 4); // 金曜

const ALL_RESERVATIONS: Reservation[] = [
  ...makeFixedReservations(todayBase, 0),
  ...makeFixedReservations(lastWeekBase, 5),
  ...makeFixedReservations(thisWeekBase, 10),
  ...makeFixedReservations(nextWeekBase, 15),
];

export default function ReservationListPage() {
  const [activeTab, setActiveTab] = useState<Tab>("本日の予約");
  const [searchOpen, setSearchOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [searched, setSearched] = useState(false);

  const [filters, setFilters] = useState({
    id: "",
    salonName: "",
    customerName: "",
    menuName: "",
    from: "",
    to: "",
  });
  const now = new Date();

  const tabFiltered = useMemo(() => {
    let range: { from: Date; to: Date };

    if (activeTab === "本日の予約") {
      const from = startOfDay(now);
      const to = addDays(from, 1);
      range = { from, to };
    } else if (activeTab === "先週の予約") {
      range = getWeekRange(now, -1);
    } else if (activeTab === "来週の予約") {
      range = getWeekRange(now, 1);
    } else {
      // 今週（デフォルト）
      range = getWeekRange(now, 0);
    }

    return ALL_RESERVATIONS.filter(
      (r) => r.startAt >= range.from && r.startAt < range.to,
    );
  }, [activeTab, now, ALL_RESERVATIONS]);

  const baseList = filters.from || filters.to ? ALL_RESERVATIONS : tabFiltered;

  const searchedFiltered = useMemo(() => {
    if (!searched) return baseList;

    return baseList.filter((r) => {
      if (filters.id && !r.id.includes(filters.id)) return false;

      if (
        filters.customerName &&
        !r.customerName.includes(filters.customerName)
      )
        return false;

      if (filters.menuName && !r.menuName.includes(filters.menuName))
        return false;

      if (filters.salonName && !r.salonName?.includes(filters.salonName))
        return false;

      if (filters.from) {
        const from = new Date(filters.from);
        if (r.startAt < startOfDay(from)) return false;
      }

      if (filters.to) {
        const to = addDays(new Date(filters.to), 1);
        if (r.startAt >= to) return false;
      }

      return true;
    });
  }, [searched, tabFiltered, filters]);

  const pageData = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return searchedFiltered.slice(start, start + PAGE_SIZE);
  }, [searchedFiltered, page]);
  const handleCsvExport = () => {
    const rows = pageData.map((r) => {
      const status = resolveStatus(r, now);
      return {
        予約ID: r.id,
        予約概要: r.type,
        メニュー名: r.menuName,
        顧客名: r.customerName,
        予約日時: `${r.startAt.toLocaleDateString(
          "ja-JP",
        )} ${r.startAt.toLocaleTimeString("ja-JP", {
          hour: "2-digit",
          minute: "2-digit",
        })}`,
        ステータス: status,
      };
    });

    const csv =
      "\uFEFF" +
      [
        Object.keys(rows[0]).join(","),
        ...rows.map((r) => Object.values(r).join(",")),
      ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "reservation_list.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setFilters({
      id: "",
      salonName: "",
      customerName: "",
      menuName: "",
      from: "",
      to: "",
    });
    setSearched(false);
    setPage(1);
  };

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  useEffect(() => {
    const raw = sessionStorage.getItem("toast");
    if (!raw) return;

    const { message } = JSON.parse(raw);
    setToastMessage(message);

    sessionStorage.removeItem("toast");
  }, []);

  useEffect(() => {
    const getData = async () => {
      const response = await reservations();
      console.log(response);
    };
    getData();
  });

  return (
    <>
      {toastMessage && (
        <CommonToast
          message={toastMessage}
          onClose={() => setToastMessage(null)}
        />
      )}
      <div className="page-content gap-6">
        <div className="page-tabs sticky top-0 bg-white z-20">
          {TABS.map((tab) => (
            <button
              key={tab}
              data-active={activeTab === tab || undefined}
              onClick={() => {
                setActiveTab(tab);
                setPage(1);
              }}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="card gap-4">
          <div
            className="header-row cursor-pointer"
            onClick={() => setSearchOpen((v) => !v)}
          >
            <div className="text-m-bold">詳細検索</div>
            <span className="text-gray-400">{searchOpen ? "⌄" : "^"}</span>
          </div>

          {searchOpen && (
            <>
              <div className="grid grid-cols-3 gap-6">
                <div className="field">
                  <label className="field-label">予約ID</label>
                  <input
                    className="input"
                    value={filters.id}
                    onChange={(e) =>
                      setFilters({ ...filters, id: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">サロン名</label>
                  <input
                    className="input"
                    value={filters.salonName}
                    onChange={(e) =>
                      setFilters({ ...filters, salonName: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">顧客名</label>
                  <input
                    className="input"
                    value={filters.customerName}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        customerName: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-[minmax(300px,1fr)_minmax(420px,1.2fr)] gap-7">
                <div className="field">
                  <label className="field-label">メニュー名</label>
                  <input
                    className="input"
                    value={filters.menuName}
                    onChange={(e) =>
                      setFilters({ ...filters, menuName: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">予約日</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="date"
                      className="input w-full"
                      value={filters.from}
                      onChange={(e) =>
                        setFilters({ ...filters, from: e.target.value })
                      }
                    />
                    <span>〜</span>
                    <input
                      type="date"
                      className="input w-full"
                      value={filters.to}
                      onChange={(e) =>
                        setFilters({ ...filters, to: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-1">
                <button
                  className="button-primary px-8"
                  onClick={() => {
                    setSearched(true);
                    setPage(1);
                  }}
                >
                  検索
                </button>
                <button className="button-secondary px-7" onClick={handleClear}>
                  クリア
                </button>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="list-title-row">
            <div className="icon-square" />
            <h2 className="list-title">予約一覧</h2>
          </div>
          <button className="square-button" onClick={handleCsvExport}>
            CSV出力
          </button>
        </div>

        <div className="card gap-0 overflow-y-auto">
          <div
            className="grid text-s-medium text-gray-500 pb-2 top-0 bg-white z-10 px-5"
            style={{ gridTemplateColumns: "120px 3fr 1fr 240px 100px 80px" }}
          >
            <div>予約ID</div>
            <div>予約概要</div>
            <div>顧客名</div>
            <div>予約日時</div>
            <div>ステータス</div>
            <div />
          </div>

          <div className="section-divider--tight" />

          {pageData.map((r) => {
            const status = resolveStatus(r, now);
            return (
              <div key={r.id}>
                <div
                  className="grid items-center py-2.5 px-5"
                  style={{
                    gridTemplateColumns: "120px 3fr 1fr 240px 100px 80px",
                  }}
                >
                  <div className="text-m-medium">{r.id}</div>
                  <div className="text-m-medium text-gray-500">{r.type}</div>
                  <div className="text-m-medium">{r.customerName}</div>

                  <div className="flex gap-3 text-m-medium">
                    <span>
                      {new Date(r.startAt).toLocaleDateString("ja-JP")}
                    </span>
                    <span className="text-gray-500">
                      {r.startAt.toLocaleTimeString("ja-JP", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      〜
                      {new Date(
                        new Date(r.startAt).setMinutes(
                          r.startAt.getMinutes() + r.durationMin,
                        ),
                      ).toLocaleTimeString("ja-JP", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  <div
                    className={`text-m-medium status ${STATUS_CLASS[status]}`}
                  >
                    {status}
                  </div>

                  <Link
                    href={{
                      pathname: `./reservation/${r.id}`,
                      query: {
                        type: r.type,
                        customerName: r.customerName,
                        menuName: r.menuName,
                        startAt: r.startAt.toISOString(),
                        durationMin: String(r.durationMin),
                        canceled: String(r.canceled),
                      },
                    }}
                  >
                    <button className="button-secondary button-xs">
                      詳細
                    </button>{" "}
                  </Link>
                </div>

                <div
                  className="grid pb-3"
                  style={{
                    gridTemplateColumns: "120px 3fr 1fr 240px 100px 80px",
                  }}
                >
                  <div />
                  <div className="col-span-5 text-m-medium text-gray-800">
                    {r.menuName}
                  </div>
                </div>

                <div className="section-divider--normal" />
              </div>
            );
          })}
        </div>

        <div className="pagination">
          {[1, 2, 3, 4].map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`pagination-button ${page === p ? "is-active" : ""}`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
