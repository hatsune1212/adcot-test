import { ReservedStatus } from "@prisma/client";
import { CategoryKey } from "@/shared/categories";

export type SalonReservationListItem = {
  id: number;
  type: string;
  customerName: string;
  menuName: string;
  startAt: string;
  durationMin: number;
  canceled: boolean;
  status: ReservedStatus;
};

export type SalonReservationDetail = {
  id: number;
  type: string;
  status: ReservedStatus;
  customerName: string;
  customerTel: string | null;
  startAt: string;
  endAt: string;
  durationMin: number;
  price: number;
  mainMenu: {
    salonName: string;
    address: string;
    menuName: string;
    durationMin: number | null;
    price: number | null;
  };
  setMenu: {
    salonName: string;
    address: string;
    menuName: string;
    durationMin: number | null;
    price: number | null;
  };
};

export type SalonMenuListItem = {
  id: number;
  name: string;
  period: string;
  createdAt: string;
  isPublic: boolean;
};

export type SalonMenuDetail = {
  id: number;
  isPublic: boolean;
  name: string;
  price: number | null;
  durationMin: number | null;
  description: string | null;
  notice: string | null;
  tags: string[];
  picture: string | null;
  setMenus: {
    id: number;
    salonName: string;
    menuName: string;
    price: number | null;
  }[];
};

export type SetMenuListItem = {
  id: number;
  salonName: string;
  prefecture: string | null;
  menuName: string;
  price: number | null;
  period: string;
};

export type SetMenuDetail = {
  id: number;
  salonName: string;
  address: string;
  stations: string;
  menuName: string;
  price: number | null;
  durationMin: number | null;
  description: string | null;
  notice: string | null;
  tags: string[];
  images: string[];
};

export type SalonNoticeCategory = "新規予約" | "キャンセル" | "システム";

export type SalonNoticeListItem = {
  id: number;
  category: SalonNoticeCategory;
  title: string;
  receivedAt: string;
  readStatus: "未読" | "既読";
};

export type SalonNoticeDetail = {
  id: number;
  category: SalonNoticeCategory;
  title: string;
  body: string;
  receivedAt: string;
  readStatus: "未読" | "既読";
};

export type SalonAccountDetail = {
  id: string;
  name: string;
  email: string;
  phone: string;
  types: CategoryKey[];
};
