import { create } from "zustand";

type ReadStatus = "未読" | "既読";
export type Category = "新規予約" | "キャンセル";

export type Notice = {
  id: string;
  category: Category;
  title: string;
  receivedAt: string;
  readStatus: ReadStatus;
};

type State = {
  notices: Notice[];
  markAsRead: (id: string) => void;
  markAsUnread: (id: string) => void;
  markCheckedAs: (ids: string[], status: ReadStatus) => void;
};

export const useNoticeStore = create<State>((set) => ({
  notices: [
    {
      id: "N1",
      category: "新規予約",
      title:
        "メッセージタイトル メッセージタイトルメッセージタイトル メッセージタイトルメッセージタイトル メッセージタイトルメッセージタイトル メッセージタイトルメッセージタイトル ",
      receivedAt: "2025/12/12",
      readStatus: "既読",
    },
    {
      id: "N2",
      category: "キャンセル",
      title:
        "メッセージタイトル メッセージタイトルメッセージタイトル メッセージタイトルメッセージタイトル メッセージタイトルメッセージタイトル メッセージタイトル",
      receivedAt: "2025/12/12",
      readStatus: "未読",
    },
    {
      id: "N3",
      category: "新規予約",
      title:
        "メッセージタイトル メッセージタイトル メッセージタイトル メッセージタイトル",
      receivedAt: "2025/12/12",
      readStatus: "既読",
    },
    {
      id: "N4",
      category: "キャンセル",
      title:
        "メッセージタイトル メッセージタイトル メッセージタイトル メッセージタイトル",
      receivedAt: "2025/12/12",
      readStatus: "既読",
    },
  ],

  markAsRead: (id) =>
    set((state) => ({
      notices: state.notices.map((n) =>
        n.id === id ? { ...n, readStatus: "既読" } : n,
      ),
    })),

  markAsUnread: (id) =>
    set((state) => ({
      notices: state.notices.map((n) =>
        n.id === id ? { ...n, readStatus: "未読" } : n,
      ),
    })),

  markCheckedAs: (ids, status) =>
    set((state) => ({
      notices: state.notices.map((n) =>
        ids.includes(n.id) ? { ...n, readStatus: status } : n,
      ),
    })),
}));
