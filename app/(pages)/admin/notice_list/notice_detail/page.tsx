"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useNoticeStore } from "../_store/useNoticeStore";
export type Category = "新規予約" | "キャンセル";

const NOTICE_DETAIL: {
  id: string;
  category: Category;
  title: string;
  body: string;
} = {
  id: "N1",
  category: "キャンセル",
  title: "メッセージタイトル ...",
  body: "メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文メッセージ本文 ...",
};

export default function NoticeDetailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const noticeId = searchParams.get("id");
  const markAsUnread = useNoticeStore((s) => s.markAsUnread);
  const categoryParam = searchParams.get("category") as Category | null;
  const markAsRead = useNoticeStore((s) => s.markAsRead);

  useEffect(() => {
    if (!noticeId) return;

    markAsRead(noticeId);
  }, [noticeId, markAsRead]);

  return (
    <div className="page-content gap-6">
      <div className="flex items-center justify-between">
        <div className="list-title-row">
          <div className="icon-square" />
          <h2 className="list-title">お知らせ詳細</h2>
        </div>

        <div className="tag rounded-md px-5 py-3 text-black text-[12px] font-medium">
          {categoryParam ?? "―"}
        </div>
      </div>

      <div className="card gap-8">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="icon-square" />
            <div className="text-m-bold">メッセージタイトル</div>
          </div>
          <div className="text-m-medium leading-relaxed">
            {NOTICE_DETAIL.title}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="icon-square" />
            <div className="text-m-bold">メッセージ内容</div>
          </div>
          <div className="text-m-medium leading-loose whitespace-pre-line">
            {NOTICE_DETAIL.body}
          </div>
        </div>
      </div>

      <div className="page-content gap-6">
        <div className="flex justify-end gap-3">
          <button
            className="button-secondary"
            onClick={() => {
              if (!noticeId) return;
              markAsUnread(noticeId);
              router.push("/admin/notice_list");
            }}
          >
            未読にする
          </button>

          <button
            className="button-primary"
            onClick={() => router.push("/admin/notice_list")}
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
