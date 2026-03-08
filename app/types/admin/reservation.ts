export type ReservationListItem = {
  id: number;
  displayId: string;
  type: "メイン予約" | "セット予約";
  salonName: string;
  customerName: string;
  menuName: string;
  startAt: Date;
  endAt: Date;
  durationMin: number;
  status: "pending" | "confirmed" | "canceled" | "no_show" | "completed";
  price: number;
  canceled: boolean;
};

export type ReservationDetail = {
  id: number;
  displayId: string;
  type: "メイン予約" | "セット予約";
  customerName: string;
  tel: string | null;
  mainMenuName: string | null;
  setMenuName: string | null;
  startAt: Date;
  endAt: Date;
  durationMin: number;
  mainMenuTimeMin: number | null;
  setMenuTimeMin: number | null;
  totalPrice: number;
  mainMenu: {
    salonName: string;
    shopAddress: string | null;
    menuName: string | null;
    durationMin: number | null;
    price: number | null;
  } | null;
  setMenu: {
    salonName: string;
    shopAddress: string | null;
    menuName: string | null;
    durationMin: number | null;
    price: number | null;
  } | null;
  status: "pending" | "confirmed" | "canceled" | "no_show" | "completed";
  canceled: boolean;
};

export type ReservationsResult = {
  list: ReservationListItem[];
  total: number;
  totalPages: number;
};

export type ReservationSearchParams = {
  reserveFrom?: string; // ISO date or datetime
  reserveTo?: string;
  shopId?: number;
  customerName?: string;
  menuName?: string;
  id?: string; // displayId の部分一致（数値部分など）
  salonName?: string;
  from?: string; // 予約日 from (YYYY-MM-DD)
  to?: string;   // 予約日 to (YYYY-MM-DD)
  page?: number;
};
