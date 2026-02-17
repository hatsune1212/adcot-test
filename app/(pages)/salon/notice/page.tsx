"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import {
  getSalonNoticeList,
  setSalonNoticeReadStatus,
} from "@/actions/salon/notice";
import type { SalonNoticeListItem } from "@/actions/salon/types";

type StatusFilter = "すべて" | "未読" | "既読";
type ReadStatus = "未読" | "既読";
type Notice = SalonNoticeListItem;

const PAGE_SIZE = 30;

export default function NoticeListPage() {
  const [statusInput, setStatusInput] = useState<StatusFilter>("すべて");
  const [categoryInput, setCategoryInput] = useState("");
  const [fromDateInput, setFromDateInput] = useState("");
  const [toDateInput, setToDateInput] = useState("");
  const [status, setStatus] = useState<StatusFilter>("すべて");
  const [category, setCategory] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [page, setPage] = useState(1);
  const [checkedIds, setCheckedIds] = useState<number[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const response = await getSalonNoticeList();
      setLoading(false);
      if (response.code !== 200 || !response.data) {
        alert(response.message ?? "お知らせの取得に失敗しました。");
        return;
      }
      setNotices(response.data);
    };
    load();
  }, []);

  const parseDate = (value: string) => {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const filtered = useMemo(() => {
    return notices.filter((n) => {
      if (status !== "すべて" && n.readStatus !== status) return false;
      if (category && n.category !== category) return false;

      const receivedAt = parseDate(n.receivedAt);
      if (!receivedAt) return false;

      if (fromDate) {
        const from = new Date(`${fromDate}T00:00:00`);
        if (receivedAt < from) return false;
      }

      if (toDate) {
        const to = new Date(`${toDate}T00:00:00`);
        to.setDate(to.getDate() + 1);
        if (receivedAt >= to) return false;
      }

      return true;
    });
  }, [notices, status, category, fromDate, toDate]);

  const pageData = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const toggleAll = () => {
    const pageIds = pageData.map((n) => n.id);
    const allChecked = pageIds.every((id) => checkedIds.includes(id));

    setCheckedIds(
      allChecked
        ? checkedIds.filter((id) => !pageIds.includes(id))
        : [...checkedIds, ...pageIds.filter((id) => !checkedIds.includes(id))],
    );
  };

  const updateReadStatus = async (
    ids: number[],
    status: ReadStatus,
  ): Promise<boolean> => {
    if (ids.length === 0) return false;
    const response = await setSalonNoticeReadStatus(
      ids,
      status === "既読",
    );
    if (response.code !== 200) {
      alert(response.message ?? "お知らせの更新に失敗しました。");
      return false;
    }
    setNotices((prev) =>
      prev.map((n) => (ids.includes(n.id) ? { ...n, readStatus: status } : n)),
    );
    return true;
  };

  const toggleReadStatus = async (id: number) => {
    const notice = notices.find((n) => n.id === id);
    if (!notice) return;
    const nextStatus: ReadStatus =
      notice.readStatus === "未読" ? "既読" : "未読";
    await updateReadStatus([id], nextStatus);
  };

  const markCheckedAs = async (status: ReadStatus) => {
    const ok = await updateReadStatus(checkedIds, status);
    if (ok) {
      setCheckedIds([]);
    }
  };

  const isAllChecked =
    pageData.length > 0 && pageData.every((n) => checkedIds.includes(n.id));

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  return (
    <div className="page-content gap-5">
      <div className="list-title-row">
        <div className="icon-square" />
        <h2 className="list-title">お知らせ一覧</h2>
      </div>

      <div className="card gap-3">
        <div className="text-m-bold">メッセージ検索</div>

        <div className="grid grid-cols-[2fr_2fr_4fr] gap-19 items-start">
          <div className="flex flex-col gap-4">
            <div className="text-s-medium">ステータス</div>
            <div className="flex gap-6 text-m-medium font-medium">
              {(["すべて", "未読", "既読"] as StatusFilter[]).map((s) => (
                <label key={s} className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={statusInput === s}
                    onChange={() => setStatusInput(s)}
                  />
                  {s}
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-s-medium">カテゴリー</div>
            <select
              className="input h-9 text-m-medium"
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value)}
            >
              <option value="">カテゴリーを選択</option>
              <option value="新規予約">新規予約</option>
              <option value="キャンセル">キャンセル</option>
              <option value="システム">システム</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-s-medium">受信日</div>
            <div className="flex items-center gap-3">
              <input
                type="date"
                className="input px-13 h-9 text-m-medium"
                value={fromDateInput}
                onChange={(e) => setFromDateInput(e.target.value)}
              />
              <span className="text-m-medium">〜</span>
              <input
                type="date"
                className="input px-13 h-9 text-m-medium"
                value={toDateInput}
                onChange={(e) => setToDateInput(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-3 pt-2">
          <button
            className="button-primary px-10"
            onClick={() => {
              setStatus(statusInput);
              setCategory(categoryInput);
              setFromDate(fromDateInput);
              setToDate(toDateInput);
              setPage(1);
            }}
          >
            検索
          </button>
          <button
            className="button-secondary px-8"
            onClick={() => {
              setStatusInput("すべて");
              setCategoryInput("");
              setFromDateInput("");
              setToDateInput("");

              setStatus("すべて");
              setCategory("");
              setFromDate("");
              setToDate("");
            }}
          >
            クリア
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between mb-1">
        <div className="text-m-bold">他サロンメニュー一覧</div>
        <div className="flex gap-3">
          <button
            className="button-secondary"
            onClick={() => markCheckedAs("未読")}
          >
            一括未読
          </button>
          <button
            className="button-secondary"
            onClick={() => markCheckedAs("既読")}
          >
            一括既読
          </button>
        </div>
      </div>

      <div className="card gap-1">
        <div className="grid grid-cols-[50px_100px_120px_minmax(0,900px)_130px_180px] px-4 pb-2 text-s-medium text-gray-500">
          <input type="checkbox" checked={isAllChecked} onChange={toggleAll} />
          <div> </div>
          <div>カテゴリー</div>
          <div>タイトル</div>
          <div>受信日</div>
          <div />
        </div>

        <div className="section-divider--tight" />

        {loading && (
          <div className="py-8 text-center text-gray-400">読み込み中...</div>
        )}

        {!loading &&
          pageData.map((n) => (
            <div key={n.id}>
              <div
                className={`grid grid-cols-[50px_100px_120px_minmax(0,900px)_130px_180px]
    items-center px-5 py-3 text-m-medium
    ${n.readStatus === "未読" ? "bg-gray-50" : "bg-white text-gray-400"}
  `}
              >
                <input
                  type="checkbox"
                  checked={checkedIds.includes(n.id)}
                  onChange={() =>
                    setCheckedIds((prev) =>
                      prev.includes(n.id)
                        ? prev.filter((x) => x !== n.id)
                        : [...prev, n.id],
                    )
                  }
                />
                <div
                  className={`text-center font-medium ${
                    n.readStatus === "未読" ? "text-black" : "text-gray-400"
                  }`}
                >
                  {n.readStatus}
                </div>
                <div>{n.category}</div>
                <div className="truncate pr-9">{n.title}</div>
                <div>
                  {parseDate(n.receivedAt)?.toLocaleDateString("ja-JP") ?? "—"}
                </div>
                <div className="flex gap-7">
                  <button
                    className="button-secondary button-xs"
                    onClick={() => toggleReadStatus(n.id)}
                  >
                    {n.readStatus === "未読" ? "既読にする" : "未読にする"}
                  </button>
                  <Link
                    href={{
                      pathname: "./notice/detail",
                      query: {
                        id: n.id,
                      },
                    }}
                  >
                    <button className="button-secondary button-xs px-4">
                      詳細
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          ))}

        {!loading && pageData.length === 0 && (
          <div className="py-8 text-center text-gray-400">
            お知らせがありません
          </div>
        )}
      </div>

      <div className="pagination">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => {
              setPage(p);
              setCheckedIds([]);
            }}
            className={`pagination-button ${page === p ? "is-active" : ""}`}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
