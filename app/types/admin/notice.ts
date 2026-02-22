export type AdminNoticeCategory = "新規予約" | "キャンセル" | "システム";

export type AdminNoticeListItem = {
  id: number;
  category: AdminNoticeCategory;
  title: string;
  receivedAt: string;
  readStatus: "未読" | "既読";
};

export type AdminNoticeDetail = {
  id: number;
  category: AdminNoticeCategory;
  title: string;
  body: string;
  receivedAt: string;
  readStatus: "未読" | "既読";
};
