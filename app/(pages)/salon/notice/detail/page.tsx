"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getSalonNoticeDetail,
  setSalonNoticeReadStatus,
} from "@/actions/salon/notice";
import type { SalonNoticeDetail } from "@/actions/salon/types";

function NoticeDetailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const noticeId = searchParams.get("id");
  const [notice, setNotice] = useState<SalonNoticeDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!noticeId) {
      setLoading(false);
      return;
    }

    const id = Number(noticeId);
    if (!Number.isInteger(id) || id <= 0) {
      setLoading(false);
      alert("お知らせIDが不正です。");
      return;
    }

    const load = async () => {
      setLoading(true);
      const response = await getSalonNoticeDetail(id);
      setLoading(false);
      if (response.code !== 200 || !response.data) {
        alert(response.message ?? "お知らせの取得に失敗しました。");
        return;
      }
      setNotice(response.data);

      if (response.data.readStatus === "未読") {
        await setSalonNoticeReadStatus([id], true);
        setNotice((prev) =>
          prev ? { ...prev, readStatus: "既読" } : prev,
        );
      }
    };

    load();
  }, [noticeId]);

  return (
    <div className="page-content gap-6">
      <div className="flex items-center justify-between">
        <div className="list-title-row">
          <div className="icon-square" />
          <h2 className="list-title">お知らせ詳細</h2>
        </div>

        <div className="tag rounded-md px-5 py-3 text-black text-[12px] font-medium">
          {notice?.category ?? "―"}
        </div>
      </div>

      <div className="card gap-8">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="icon-square" />
            <div className="text-m-bold">メッセージタイトル</div>
          </div>
          <div className="text-m-medium leading-relaxed px-5">
            {loading ? "読み込み中..." : notice?.title ?? "—"}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="icon-square" />
            <div className="text-m-bold">メッセージ内容</div>
          </div>
          <div className="text-m-medium leading-loose whitespace-pre-line px-5">
            {loading ? "読み込み中..." : notice?.body ?? "—"}
          </div>
        </div>
      </div>

      <div className="page-content gap-6">
        <div className="flex justify-end gap-3">
          <button
            className="button-secondary"
            onClick={async () => {
              if (!noticeId) return;
              const id = Number(noticeId);
              if (!Number.isInteger(id) || id <= 0) return;
              const response = await setSalonNoticeReadStatus([id], false);
              if (response.code !== 200) {
                alert(response.message ?? "お知らせの更新に失敗しました。");
                return;
              }
              router.push("../notice");
            }}
          >
            未読にする
          </button>

          <button
            className="button-primary"
            onClick={() => router.push("../notice")}
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}

export default function NoticeDetailPage() {
  return (
    <Suspense fallback={<div className="text-center p-10">Loading...</div>}>
      <NoticeDetailContent />
    </Suspense>
  )
}
