"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useSalonStore } from "./_store/useSalonStore";
import { useSearchParams, useRouter } from "next/navigation";
import CommonToast from "@/components/common/toast/CommonToast";

type SalonType = "ヘア" | "ネイル" | "まつ毛" | "リラク" | "エステ";
type Status = "有効" | "停止";

type Salon = {
  id: string;
  types: SalonType[];
  name: string;
  status: Status;
};

export default function SalonListPage() {
  const salons = useSalonStore((s) => s.salons);
  const [inputFilters, setInputFilters] = useState({
    id: "",
    name: "",
    types: [] as SalonType[],
    status: "すべて" as "すべて" | Status,
  });

  const [appliedFilters, setAppliedFilters] = useState(inputFilters);

  const filtered = useMemo(() => {
    return salons.filter((s) => {
      if (appliedFilters.id && !s.id.includes(appliedFilters.id)) return false;
      if (appliedFilters.name && !s.name.includes(appliedFilters.name))
        return false;

      if (
        appliedFilters.types.length > 0 &&
        !appliedFilters.types.some((t) => s.types.includes(t))
      )
        return false;

      if (
        appliedFilters.status !== "すべて" &&
        s.status !== appliedFilters.status
      )
        return false;

      return true;
    });
  }, [appliedFilters, salons]);

  const [page, setPage] = useState(1);
  const PAGE_SIZE = 30;

  const pageData = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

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
  }, [toastType]);

  return (
    <>
      {toast && <CommonToast message={toast} onClose={() => setToast(null)} />}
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
                  value={inputFilters.id}
                  onChange={(e) =>
                    setInputFilters({ ...inputFilters, id: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="field">
                <label className="field-label">サロン種別</label>
                <div className="flex gap-x-6 gap-y-3 pt-2 text-m-medium font-medium">
                  {["ヘア", "ネイル", "まつ毛", "リラク", "エステ"].map((t) => (
                    <label key={t} className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={inputFilters.types.includes(t as SalonType)}
                        onChange={(e) =>
                          setInputFilters({
                            ...inputFilters,
                            types: e.target.checked
                              ? [...inputFilters.types, t as SalonType]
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
                            status: s as any,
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
                const cleared = {
                  id: "",
                  name: "",
                  types: [],
                  status: "すべて" as const,
                };
                setInputFilters(cleared);
                setAppliedFilters(cleared);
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
            <h2 className="list-title">予約一覧</h2>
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

          {filtered.map((s) => (
            <div key={s.id}>
              <div className="grid grid-cols-[150px_250px_1fr_130px_110px] text-s-medium items-center py-3">
                <div className="text-m-medium pl-5">{s.id}</div>
                <div className="text-m-medium">{s.types.join(" / ")}</div>
                <div className="text-m-medium truncate">{s.name}</div>
                <div className="text-m-medium">{s.status}</div>
                <Link href={`/admin/salon/register?id=${s.id}`}>
                  <button className="button-secondary button-xs">詳細</button>
                </Link>
              </div>
              <div className="section-divider--normal" />
            </div>
          ))}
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
