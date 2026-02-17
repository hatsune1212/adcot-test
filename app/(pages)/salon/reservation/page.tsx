"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import CommonToast from "../../../components/common/toast/CommonToast";
import { reservations } from "@/actions/salon/reservation";
import type { SalonReservationListItem } from "@/actions/salon/types";

const TABS = ["本日の予約", "先週の予約", "今週の予約", "来週の予約"] as const;
type Tab = (typeof TABS)[number];

type Status = "キャンセル" | "予約確定" | "来店済";

type Reservation = SalonReservationListItem;

const PAGE_SIZE = 30;

const STATUS_CLASS: Record<Status, string> = {
  キャンセル: "status-cancel",
  予約確定: "status-wait",
  来店済: "status-done",
};

const formatReservationId = (id: number) => `R${String(id).padStart(6, "0")}`;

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

const resolveStatus = (r: Reservation, now: Date): Status => {
  if (r.canceled) return "キャンセル";
  const startAt = new Date(r.startAt);
  const endAt = new Date(startAt);
  endAt.setMinutes(endAt.getMinutes() + r.durationMin);
  if (now < endAt) return "予約確定";
  return "来店済";
};

export default function ReservationListPage() {
  const [activeTab, setActiveTab] = useState<Tab>("本日の予約");
  const [searchOpen, setSearchOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [searched, setSearched] = useState(false);
  const [allReservations, setAllReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    id: "",
    customerName: "",
    menuName: "",
    from: "",
    to: "",
  });
  const now = new Date();

  useEffect(() => {
    const getData = async () => {
      setLoading(true);
      const response = await reservations();
      setLoading(false);

      if (response.code !== 200 || !response.data) {
        alert(response.message ?? "予約一覧の取得に失敗しました。");
        return;
      }

      setAllReservations(response.data);
    };

    getData();
  }, []);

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
      range = getWeekRange(now, 0);
    }

    return allReservations.filter((r) => {
      const startAt = new Date(r.startAt);
      return startAt >= range.from && startAt < range.to;
    });
  }, [activeTab, now, allReservations]);

  const baseList = filters.from || filters.to ? allReservations : tabFiltered;

  const searchedFiltered = useMemo(() => {
    if (!searched) return baseList;

    return baseList.filter((r) => {
      if (
        filters.id &&
        !String(r.id).includes(filters.id) &&
        !formatReservationId(r.id).includes(filters.id)
      )
        return false;

      if (
        filters.customerName &&
        !r.customerName.includes(filters.customerName)
      )
        return false;

      if (filters.menuName && !r.menuName.includes(filters.menuName))
        return false;

      const startAt = new Date(r.startAt);

      if (filters.from) {
        const from = new Date(filters.from);
        if (startAt < startOfDay(from)) return false;
      }

      if (filters.to) {
        const to = addDays(new Date(filters.to), 1);
        if (startAt >= to) return false;
      }

      return true;
    });
  }, [searched, baseList, filters]);

  const totalPages = Math.max(1, Math.ceil(searchedFiltered.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const pageData = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return searchedFiltered.slice(start, start + PAGE_SIZE);
  }, [searchedFiltered, page]);

  const handleClear = () => {
    setFilters({
      id: "",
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
                    placeholder="予約IDを入力"
                    value={filters.id}
                    onChange={(e) =>
                      setFilters({ ...filters, id: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">顧客名</label>
                  <input
                    className="input"
                    placeholder="顧客名を入力"
                    value={filters.customerName}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        customerName: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">メニュー名</label>
                  <input
                    className="input"
                    placeholder="メニュー名を入力"
                    value={filters.menuName}
                    onChange={(e) =>
                      setFilters({ ...filters, menuName: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div className="field col-span-2">
                  <label className="field-label">予約日</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="date"
                      className="input w-full"
                      placeholder="予約日を選択"
                      value={filters.from}
                      onChange={(e) =>
                        setFilters({ ...filters, from: e.target.value })
                      }
                    />
                    <span>〜</span>
                    <input
                      type="date"
                      className="input w-full"
                      placeholder="予約日を選択"
                      value={filters.to}
                      onChange={(e) =>
                        setFilters({ ...filters, to: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  className="button-primary px-4"
                  onClick={() => {
                    setSearched(true);
                    setPage(1);
                  }}
                >
                  検索
                </button>
                <button className="button-secondary px-4" onClick={handleClear}>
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
        </div>

        <div className="card gap-0 overflow-y-auto">
          <div
            className="grid text-s-medium text-gray-500 pb-2 top-0 bg-white z-10 px-5"
            style={{ gridTemplateColumns: "120px 3fr 1fr 240px 100px 80px" }}
          >
            <div>予約ID</div>
            <div>種別</div>
            <div>顧客名</div>
            <div>予約日時</div>
            <div>ステータス</div>
            <div />
          </div>

          <div className="section-divider--tight" />

          {loading && (
            <div className="px-5 py-6 text-m-medium text-gray-500">読み込み中...</div>
          )}

          {!loading && pageData.length === 0 && (
            <div className="px-5 py-6 text-m-medium text-gray-500">予約データがありません。</div>
          )}

          {!loading &&
            pageData.map((r) => {
              const status = resolveStatus(r, now);
              const startAt = new Date(r.startAt);
              return (
                <div key={r.id}>
                  <div
                    className="grid items-center py-2 px-5"
                    style={{
                      gridTemplateColumns: "120px 3fr 1fr 240px 100px 80px",
                    }}
                  >
                    <div className="text-m-medium">
                      {formatReservationId(r.id)}
                    </div>
                    <div className="text-m-medium text-gray-500">{r.type}</div>
                    <div className="text-m-medium">{r.customerName}</div>

                    <div className="flex gap-3 text-m-medium">
                      <span>{startAt.toLocaleDateString("ja-JP")}</span>
                      <span className="text-gray-500">
                        {startAt.toLocaleTimeString("ja-JP", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        〜
                        {new Date(
                          new Date(startAt).setMinutes(
                            startAt.getMinutes() + r.durationMin,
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

                    <Link href={`./reservation/${r.id}`}>
                      <button className="button-secondary button-xs">詳細</button>{" "}
                    </Link>
                  </div>

                  <div
                    className="grid pb-1.5"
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
      </div>
    </>
  );
}
