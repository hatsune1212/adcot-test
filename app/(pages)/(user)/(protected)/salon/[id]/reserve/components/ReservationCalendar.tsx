"use client";

import { useMemo, useState } from "react";
import { Circle, X } from "lucide-react";

type Props = {
  startHour?: number;
  endHour?: number;
  onSelect?: (date: Date | null) => void;
  selectedDate?: Date | null;
  baseDate?: Date | null; // 起点日時
  durationMinutes?: number; // 施術時間（分）
};

const DEFAULT_START = 11;
const DEFAULT_END = 19;

const getToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const addDays = (date: Date, days: number) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

const getMonday = (date: Date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

export default function ReservationCalendar({
  startHour = DEFAULT_START,
  endHour = DEFAULT_END,
  onSelect,
  selectedDate,
  baseDate,
  durationMinutes,
}: Props) {
  const today = useMemo(() => getToday(), []);
  const now = useMemo(() => new Date(), []);

  const selectableFrom = useMemo(() => {
    // セットメニュー用：メイン予約日時 + 施術時間
    if (baseDate && durationMinutes) {
      const d = new Date(baseDate);
      d.setMinutes(d.getMinutes() + durationMinutes);
      return d;
    }

    // メインメニュー用：アクセス日時 + 30分
    const d = new Date(now);
    d.setMinutes(d.getMinutes() + 30);
    return d;
  }, [now, baseDate, durationMinutes]);

  const [weekStart, setWeekStart] = useState<Date>(() => getMonday(today));

  const thisWeekMonday = useMemo(() => getMonday(today), [today]);
  const canGoPrev = weekStart.getTime() > thisWeekMonday.getTime();

  const getEndOfNextMonth = (date: Date) => {
    const d = new Date(date);
    d.setMonth(d.getMonth() + 2, 0);
    d.setHours(23, 59, 59, 999);
    return getMonday(d);
  };

  const endLimitMonday = useMemo(() => getEndOfNextMonth(today), [today]);
  const canGoNext = weekStart.getTime() < endLimitMonday.getTime();

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );

  const times = useMemo(() => {
    const list: string[] = [];
    for (let h = startHour; h <= endHour; h++) {
      list.push(`${h}:00`);
      if (h !== endHour) list.push(`${h}:30`);
    }
    return list;
  }, [startHour, endHour]);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="text-m-bold text-center">予約可能日時</div>

      <div className="flex items-center justify-between text-m-medium">
        <button
          className={`button-secondary ${
            !canGoPrev ? "opacity-40 cursor-not-allowed" : ""
          }`}
          disabled={!canGoPrev}
          onClick={() => setWeekStart(addDays(weekStart, -7))}
        >
          ← 前の1週間
        </button>

        <button
          className={`button-secondary ${
            !canGoNext ? "opacity-40 cursor-not-allowed" : ""
          }`}
          disabled={!canGoNext}
          onClick={() => setWeekStart(addDays(weekStart, 7))}
        >
          次の1週間 →
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-center text-[11px]">
          <thead>
            <tr>
              <th className="border border-gray-200 bg-gray-50 px-2 py-1">
                日時
              </th>
              {days.map((d, i) => {
                const isPast = d < today;
                return (
                  <th
                    key={i}
                    className={`border border-gray-200 px-2 py-1 font-medium ${
                      isPast ? "bg-gray-100 text-gray-400" : "bg-gray-50"
                    }`}
                  >
                    <div>{d.getDate()}</div>
                    <div className="text-[10px]">
                      （{"日月火水木金土"[d.getDay()]}）
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {times.map((time) => (
              <tr key={time}>
                <td className="border border-gray-200 bg-gray-50 px-2 py-0.5 font-medium">
                  {time}
                </td>

                {days.map((d, i) => {
                  const slotDate = new Date(
                    d.getFullYear(),
                    d.getMonth(),
                    d.getDate(),
                    Number(time.split(":")[0]),
                    Number(time.split(":")[1]),
                  );
                  const isSelected =
                    selectedDate &&
                    slotDate.getTime() === selectedDate.getTime();

                  const isDisabledBySelection = selectedDate && !isSelected;

                  const isPastDay = d < today;
                  const isTooEarly = slotDate < selectableFrom;

                  const telEnd = new Date(selectableFrom);
                  telEnd.setMinutes(telEnd.getMinutes() + 30);

                  const isTel = slotDate >= selectableFrom && slotDate < telEnd;

                  return (
                    <td
                      key={i}
                      className={`
  border px-1 py-1 leading-none
  ${
    isPastDay
      ? "bg-gray-100 border-gray-200"
      : isSelected
        ? "bg-gray-400 border-gray-300"
        : isDisabledBySelection
          ? "bg-gray-50 opacity-40 border-gray-200"
          : "cursor-pointer hover:bg-blue-50 border-gray-200"
  }
`}
                      onClick={() => {
                        if (isPastDay || isTooEarly || isTel) return;

                        // すでに選択されている → 解除
                        if (isSelected) {
                          onSelect?.(null);
                          return;
                        }

                        // 未選択 → 選択
                        if (!isDisabledBySelection) {
                          onSelect?.(slotDate);
                        }
                      }}
                    >
                      {isPastDay ? null : isTooEarly ? (
                        <X className="mx-auto h-3 w-3 text-gray-300" />
                      ) : isTel ? (
                        <span className="text-[10px] font-bold text-black">
                          TEL
                        </span>
                      ) : (
                        <span className="relative inline-block h-3 w-3">
                          <Circle className="mx-auto h-3 w-3 text-gray-700" />
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
