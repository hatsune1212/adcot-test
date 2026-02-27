"use client";

import { useCallback, useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import CommonToast from "@/components/common/toast/CommonToast";
import { CATEGORY_TABS, CategoryKey } from "@/shared/categories";
import { salons } from "@/actions/admin/salon";
import type { SalonListItem } from "@/types/admin/salon";

type Status = "有効" | "停止";

type Filters = {
  id: string;
  name: string;
  types: CategoryKey[];
  status: "すべて" | Status;
};

const initialFilters: Filters = {
  id: "",
  name: "",
  types: [],
  status: "すべて",
};

function SalonListContent() {
  const [list, setList] = useState<SalonListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [inputFilters, setInputFilters] = useState<Filters>(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState<Filters>(initialFilters);
  const [page, setPage] = useState(1);

  const fetchSalons = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await salons({
      page,
      id: appliedFilters.id || undefined,
      name: appliedFilters.name || undefined,
      types:
        appliedFilters.types.length > 0 ? appliedFilters.types : undefined,
      status:
        appliedFilters.status !== "すべて"
          ? appliedFilters.status
          : undefined,
    });
    setLoading(false);
    if (res.code !== 200 || !res.data) {
      setError(res.message ?? "取得に失敗しました");
      setList([]);
      setTotal(0);
      setTotalPages(1);
      return;
    }
    setList(res.data.list);
    setTotal(res.data.total);
    setTotalPages(res.data.totalPages);
  }, [page, appliedFilters]);

  useEffect(() => {
    fetchSalons();
  }, [fetchSalons]);

  const searchParams = useSearchParams();
  const router = useRouter();
  const toastType = searchParams.get("toast");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toastType) return;

    if (toastType === "create") {
      setToast("サロンを登録しました");
    }
    if (toastType === "update") {
      setToast("サロン情報を更新しました");
    }
    if (toastType === "delete") {
      setToast("サロンを削除しました");
    }

    const timer = setTimeout(() => {
      setToast(null);
      router.replace("/admin/salon");
    }, 2000);

    return () => clearTimeout(timer);
  }, [toastType, router]);

  return (
    <>
      {toast && <CommonToast message={toast} onClose={() => setToast(null)} />}
      {error && (
        <CommonToast message={error} onClose={() => setError(null)} />
      )}
      <div className="page-content gap-6">
        <div className="card gap-3">
          <div className="text-m-bold">詳細検索</div>
          <div className="section-divider--tight" />

          <div className="grid grid-cols-[2fr_3fr] gap-12">
            <div className="flex flex-col gap-5">
              <div className="field">
                <label className="field-label">サロンID</label>
                <input
                  className="input"
                  placeholder="サロンIDを入力"
                  value={inputFilters.id}
                  onChange={(e) =>
                    setInputFilters({ ...inputFilters, id: e.target.value })
                  }
                />
              </div>

              <div className="field">
                <label className="field-label">サロン名</label>
                <input
                  className="input"
                  placeholder="サロン名を入力"
                  value={inputFilters.name}
                  onChange={(e) =>
                    setInputFilters({ ...inputFilters, name: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="field">
                <label className="field-label">サロン種別</label>
                <div className="flex gap-x-6 gap-y-3 pt-2 text-m-medium font-medium">
                  {CATEGORY_TABS.map((t) => (
                    <label key={t} className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={inputFilters.types.includes(t)}
                        onChange={(e) =>
                          setInputFilters({
                            ...inputFilters,
                            types: e.target.checked
                              ? [...inputFilters.types, t]
                              : inputFilters.types.filter((x) => x !== t),
                          })
                        }
                      />
                      {t}
                    </label>
                  ))}
                </div>
              </div>

              <div className="field">
                <label className="field-label">ステータス</label>
                <div className="flex gap-x-6 gap-y-3 pt-2 text-m-medium font-medium">
                  {["すべて", "有効", "停止"].map((s) => (
                    <label key={s} className="flex items-center gap-1">
                      <input
                        type="radio"
                        checked={inputFilters.status === s}
                        onChange={() =>
                          setInputFilters({
                            ...inputFilters,
                            status: s as "すべて" | Status,
                          })
                        }
                      />
                      {s}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <button
              className="button-primary px-10"
              onClick={() => {
                setAppliedFilters(inputFilters);
                setPage(1);
              }}
            >
              検索
            </button>
            <button
              className="button-secondary px-8"
              onClick={() => {
                setInputFilters(initialFilters);
                setAppliedFilters(initialFilters);
                setPage(1);
              }}
            >
              クリア
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="list-title-row">
            <div className="icon-square" />
            <h2 className="list-title">サロン一覧</h2>
          </div>

          <Link href="/admin/salon/register">
            <button className="square-button">新規サロン登録</button>
          </Link>
        </div>

        <div className="card gap-0">
          <div className="grid grid-cols-[150px_250px_1fr_130px_110px] text-s-medium text-gray-500 pb-2">
            <div className="pl-5">サロンID</div>
            <div>サロン種別</div>
            <div>サロン名</div>
            <div>ステータス</div>
            <div />
          </div>

          <div className="section-divider--tight" />

          {loading ? (
            <div className="py-8 text-center text-m-medium text-gray-500">
              読み込み中...
            </div>
          ) : (
            list.map((s) => (
              <div key={s.id}>
                <div className="grid grid-cols-[150px_250px_1fr_130px_110px] text-s-medium items-center py-3">
                  <div className="text-m-medium pl-5">{s.displayId}</div>
                  <div className="text-m-medium">{s.types.join(" / ")}</div>
                  <div className="text-m-medium truncate">{s.name}</div>
                  <div className="text-m-medium">{s.status}</div>
                  <Link href={`/admin/salon/register?id=${s.displayId}`}>
                    <button className="button-secondary button-xs">
                      詳細
                    </button>
                  </Link>
                </div>
                <div className="section-divider--normal" />
              </div>
            ))
          )}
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

export default function SalonListPage() {
  return (
    // prob change the fallback
    <Suspense fallback={<div className="text-center p-10">Loading...</div>}>
      <SalonListContent />
    </Suspense>
  )
}