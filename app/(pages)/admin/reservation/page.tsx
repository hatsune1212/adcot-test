"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { reservations } from "@/actions/admin/reservation";
import type { ReservationListItem } from "@/types/admin/reservation";
import CommonToast from "../../../components/common/toast/CommonToast";

const TABS = ["本日の予約", "先週の予約", "今週の予約", "来週の予約"] as const;
type Tab = (typeof TABS)[number];

type Status = "キャンセル" | "予約確定" | "来店済";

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
  const day = base.getDay();
  const mondayDiff = (day + 6) % 7;
  const monday = addDays(startOfDay(base), -mondayDiff + offset * 7);
  const sunday = addDays(monday, 6);
  return { from: monday, to: addDays(sunday, 1) };
};

function resolveStatus(r: ReservationListItem, now: Date): Status {
  if (r.canceled) return "キャンセル";
  if (now < r.endAt) return "予約確定";
  return "来店済";
}

function getReserveRangeFromTab(tab: Tab, now: Date): { reserveFrom: string; reserveTo: string } {
  if (tab === "本日の予約") {
    const from = startOfDay(now);
    const to = addDays(from, 1);
    return { reserveFrom: from.toISOString(), reserveTo: to.toISOString() };
  }
  if (tab === "先週の予約") {
    const { from, to } = getWeekRange(now, -1);
    return { reserveFrom: from.toISOString(), reserveTo: to.toISOString() };
  }
  if (tab === "来週の予約") {
    const { from, to } = getWeekRange(now, 1);
    return { reserveFrom: from.toISOString(), reserveTo: to.toISOString() };
  }
  const { from, to } = getWeekRange(now, 0);
  return { reserveFrom: from.toISOString(), reserveTo: to.toISOString() };
}

export default function ReservationListPage() {
  const [activeTab, setActiveTab] = useState<Tab>("本日の予約");
  const [searchOpen, setSearchOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [searched, setSearched] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState(0);
  const [list, setList] = useState<ReservationListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState({
    id: "",
    salonName: "",
    customerName: "",
    menuName: "",
    from: "",
    to: "",
  });
  const now = new Date();

  const fetchReservations = useCallback(async () => {
    setLoading(true);
    setError(null);
    const base = getReserveRangeFromTab(activeTab, now);
    const params: Parameters<typeof reservations>[0] = {
      page,
      ...base,
    };
    if (searched) {
      if (filters.id) params.id = filters.id;
      if (filters.salonName) params.salonName = filters.salonName;
      if (filters.customerName) params.customerName = filters.customerName;
      if (filters.menuName) params.menuName = filters.menuName;
      if (filters.from) {
        const tabFrom = new Date(base.reserveFrom);
        const customFrom = startOfDay(new Date(filters.from));
        params.reserveFrom = (tabFrom > customFrom ? tabFrom : customFrom).toISOString();
      }
      if (filters.to) {
        const toEnd = addDays(new Date(filters.to), 1);
        const tabTo = new Date(base.reserveTo);
        params.reserveTo = (tabTo < toEnd ? tabTo : toEnd).toISOString();
      }
    }
    const response = await reservations(params);
    setLoading(false);
    if (response.code !== 200 || !response.data) {
      setError(response.message ?? "予約一覧の取得に失敗しました。");
      setList([]);
      setTotal(0);
      setTotalPages(1);
      return;
    }
    setList(response.data.list);
    setTotal(response.data.total);
    setTotalPages(response.data.totalPages);
  }, [activeTab, page, searched, searchTrigger]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  const handleCsvExport = () => {
    const rows = list.map((r) => {
      const status = resolveStatus(r, now);
      return {
        予約ID: r.displayId,
        予約概要: r.type,
        メニュー名: r.menuName,
        顧客名: r.customerName,
        予約日時: `${r.startAt.toLocaleDateString("ja-JP")} ${r.startAt.toLocaleTimeString("ja-JP", {
          hour: "2-digit",
          minute: "2-digit",
        })}`,
        ステータス: status,
      };
    });
    if (rows.length === 0) return;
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
    try {
      const { message } = JSON.parse(raw);
      setToastMessage(message);
    } finally {
      sessionStorage.removeItem("toast");
    }
  }, []);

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
                    setSearchTrigger((t) => t + 1);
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
          <button
            className="square-button"
            onClick={handleCsvExport}
            disabled={list.length === 0}
          >
            CSV出力
          </button>
        </div>

        {error && (
          <div className="card text-red-600 text-m-medium">{error}</div>
        )}

        {loading ? (
          <div className="card text-gray-500 text-m-medium">
            読み込み中…
          </div>
        ) : (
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

            {list.map((r) => {
              const status = resolveStatus(r, now);
              return (
                <div key={`${r.id}-${r.type}`}>
                  <div
                    className="grid items-center py-2.5 px-5"
                    style={{
                      gridTemplateColumns: "120px 3fr 1fr 240px 100px 80px",
                    }}
                  >
                    <div className="text-m-medium">{r.displayId}</div>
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
                        {r.endAt.toLocaleTimeString("ja-JP", {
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

                    <Link href={`./reservation/${r.id}`}>
                      <button className="button-secondary button-xs">
                        詳細
                      </button>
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
        )}

        {!loading && totalPages > 1 && (
          <div className="pagination">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`pagination-button ${page === p ? "is-active" : ""}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
