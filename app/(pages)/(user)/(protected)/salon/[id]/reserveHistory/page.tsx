"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MOCK_SHOPS } from "../../../_components/mockShops";
import { MOCK_MENUS } from "../../../_components/mockMenus";

type CategoryKey = "ヘア" | "ネイル" | "まつ毛" | "リラク" | "エステ";

type ReservationItem = {
  reservationId: number;
  salonId: number;
  salonName: string;
  address: string;
  stationText: string;
  category: CategoryKey;

  mainMenu: {
    id: number;
    name: string;
    durationMinutes: number;
  };
  setMenu?: {
    id: number;
    name: string;
    durationMinutes: number;
  };

  reservedAtISO: string; // 予約開始 ISO
  canceled: boolean; // キャンセル済みフラグ
};

type DisplayStatus = "キャンセル" | "来店済み" | "予約時間前";

const pad2 = (n: number) => String(n).padStart(2, "0");

const formatDateTimeJP = (date: Date) => {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const hh = pad2(date.getHours());
  const mm = pad2(date.getMinutes());
  return `${y}年${m}月${d}日 ${hh}：${mm}`;
};

const addMinutes = (base: Date, minutes: number) =>
  new Date(base.getTime() + minutes * 60 * 1000);

const calcTotalDurationMinutes = (r: ReservationItem) =>
  r.mainMenu.durationMinutes + (r.setMenu?.durationMinutes ?? 0);

const getDisplayStatus = (r: ReservationItem, nowMs: number): DisplayStatus => {
  if (r.canceled) return "キャンセル";

  const startMs = new Date(r.reservedAtISO).getTime();
  const endMs = startMs + calcTotalDurationMinutes(r) * 60 * 1000;

  if (nowMs > endMs) return "来店済み";
  return "予約時間前";
};

const isCancelable = (r: ReservationItem, nowMs: number) => {
  const status = getDisplayStatus(r, nowMs);
  if (status !== "予約時間前") return false;

  const startMs = new Date(r.reservedAtISO).getTime();
  const endMs = startMs + calcTotalDurationMinutes(r) * 60 * 1000;

  return nowMs <= endMs;
};

export default function Page() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const salonId = Number(id);

  const shop = useMemo(() => {
    return (
      MOCK_SHOPS.find((s: any) => Number(s.id) === salonId) ?? MOCK_SHOPS[0]
    );
  }, [salonId]);

  const shopMenus = useMemo(() => {
    const sid = Number(shop?.id);
    return MOCK_MENUS.filter((m: any) => Number(m.shopId) === sid);
  }, [shop]);

  const seededReservations = useMemo<ReservationItem[]>(() => {
    const now = new Date();
    const main1 = shopMenus[0];
    const set1 = shopMenus[1];

    const makeMenu = (m: any) => ({
      id: Number(m?.id ?? 0),
      name: String(m?.name ?? "サービス名サービス名サービス名"),
      durationMinutes: Number(m?.durationMinutes ?? m?.duration ?? 90),
    });

    const categoryOf = (m: any): CategoryKey => {
      const c = String(m?.category ?? "ヘア");
      if (c === "ネイル" || c === "まつ毛" || c === "リラク" || c === "エステ")
        return c;
      return "ヘア";
    };

    const salonName = String(shop?.salonName ?? "サロン名");
    const address = String(
      shop?.address ?? "東京都 渋谷区 道玄坂 1-1-1 渋谷マークシティ17F",
    );
    const stationText = String(
      shop?.nearestStation ?? shop?.nearestStation ?? "渋谷駅 徒歩5分",
    );
    return [
      {
        reservationId: 1,
        salonId: Number(shop?.id ?? salonId),
        salonName,
        address,
        stationText,
        category: categoryOf(main1),
        mainMenu: makeMenu(main1),
        setMenu: set1 ? makeMenu(set1) : undefined,
        reservedAtISO: addMinutes(now, 60).toISOString(), // 1時間後
        canceled: false,
      },
    ];
  }, [shop, shopMenus, salonId]);

  const [reservations, setReservations] =
    useState<ReservationItem[]>(seededReservations);

  const nowMs = Date.now();

  const handleReserveSame = (r: ReservationItem) => {
    const params = new URLSearchParams({
      menuId: String(r.mainMenu.id),
    });
    if (r.setMenu) params.set("setMenuId", String(r.setMenu.id));
    router.push(`/salon/${salonId}/reserve?${params.toString()}`);
  };

  const handleReserveOtherSet = () => {
    router.push(`/salon/${salonId}/menu/detail`);
  };

  const handleCancel = (reservationId: number) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.reservationId === reservationId ? { ...r, canceled: true } : r,
      ),
    );
  };
  const goToConfirm = (reservationId: number) => {
    router.push(
      `/salon/${salonId}/reserveHistory/confirm?rid=${reservationId}`,
    );
  };

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <div className="list-title-row">
            <div className="list-title">予約履歴</div>
          </div>

          {reservations.map((r) => {
            const status = getDisplayStatus(r, nowMs);
            const canCancel = isCancelable(r, nowMs);

            const statusClass =
              status === "キャンセル" ? "status status-cancel" : "status";

            const reservedAt = new Date(r.reservedAtISO);

            const serviceLine = r.setMenu
              ? `${r.mainMenu.name}　${r.setMenu.name}`
              : r.mainMenu.name;

            return (
              <section key={r.reservationId} className="card">
                <div className="section-title">メインサービス</div>
                <div
                  className="section-box cursor-pointer hover:bg-gray-50 transition"
                  onClick={() => goToConfirm(r.reservationId)}
                >
                  <div className="header-row">
                    <span className={statusClass}>{status}</span>
                    <span className="text-m-medium text-gray-600">
                      {formatDateTimeJP(reservedAt)}
                    </span>
                  </div>

                  <div className="section-divider--tight" />

                  <div className="tag-list">
                    <span className="tag">{r.category}</span>
                  </div>

                  <div className="icon-text-row px-3">
                    <div className="icon-square" />
                    <div className="text-m-medium">{r.salonName}</div>
                  </div>

                  <div className="icon-text-row px-3">
                    <div className="icon-square" />
                    <div className="text-m-medium text-gray-700">
                      {r.address}
                    </div>
                  </div>

                  <div className="icon-text-row px-3">
                    <div className="icon-square" />
                    <div className="text-m-medium text-gray-700">
                      {r.stationText}
                    </div>
                  </div>

                  <div className="text-m-medium leading-relaxed">
                    {serviceLine}
                  </div>
                </div>

                {r.setMenu && (
                  <>
                    <div className="section-title mt-1">セットサービス</div>
                    <div
                      className="section-box cursor-pointer hover:bg-gray-50 transition"
                      onClick={() => goToConfirm(r.reservationId)}
                    >
                      <div className="header-row">
                        <span className={statusClass}>{status}</span>
                        <span className="text-m-medium text-gray-600">
                          {formatDateTimeJP(reservedAt)}
                        </span>
                      </div>

                      <div className="section-divider--tight" />

                      <div className="tag-list">
                        <span className="tag">{r.category}</span>
                      </div>

                      <div className="icon-text-row px-3">
                        <div className="icon-square" />
                        <div className="text-m-medium">{r.salonName}</div>
                      </div>

                      <div className="icon-text-row px-3">
                        <div className="icon-square" />
                        <div className="text-m-medium text-gray-700">
                          {r.address}
                        </div>
                      </div>

                      <div className="icon-text-row px-3">
                        <div className="icon-square" />
                        <div className="text-m-medium text-gray-700">
                          {r.stationText}
                        </div>
                      </div>

                      <div className="text-m-medium leading-relaxed">
                        {r.mainMenu.name} {r.setMenu.name}
                      </div>
                    </div>
                  </>
                )}

                <div className="action-row pt-1">
                  <button
                    type="button"
                    className="square-button flex-1"
                    onClick={() => handleReserveSame(r)}
                  >
                    同じ内容で予約
                  </button>

                  <button
                    type="button"
                    className="square-button flex-1"
                    onClick={handleReserveOtherSet}
                  >
                    別のセットで予約
                  </button>

                  <button
                    type="button"
                    className={[
                      "square-button flex-1",
                      !canCancel && "opacity-40 cursor-not-allowed",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    disabled={!canCancel}
                    onClick={() => handleCancel(r.reservationId)}
                    title={
                      canCancel
                        ? "予約をキャンセルします"
                        : "「予約時間前」かつ「予約時間+施術時間」までのみキャンセル可能です"
                    }
                  >
                    予約キャンセル
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
