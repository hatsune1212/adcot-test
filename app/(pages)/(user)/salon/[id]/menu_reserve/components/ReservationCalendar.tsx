"use client";

import { useMemo, useState } from "react";

type Props = {
  startHour?: number;
  endHour?: number;
  onSelect?: (date: Date) => void;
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
  const diff = day === 0 ? -6 : 1 - day; // 日曜の場合は前の月曜日に戻る
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

export default function ReservationCalendar({
  startHour = DEFAULT_START,
  endHour = DEFAULT_END,
  onSelect,
}: Props) {
  const today = useMemo(() => getToday(), []);

  const [weekStart, setWeekStart] = useState<Date>(() => getMonday(today));

  const thisWeekMonday = useMemo(() => getMonday(today), [today]);
  const canGoPrev = weekStart.getTime() > thisWeekMonday.getTime();

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  const times = useMemo(() => {
    const list: string[] = [];
    for (let h = startHour; h <= endHour; h++) {
      list.push(`${h}:00`);
      if (h !== endHour) {
        list.push(`${h}:30`);
      }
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
          className="button-secondary"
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
                const isPast = d.getTime() < today.getTime();
                return (
                  <th
                    key={i}
                    className={`border border-gray-200 px-2 py-1 font-medium
                      ${isPast ? "bg-gray-100 text-gray-400" : "bg-gray-50"}
                    `}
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
                <td className="border border-gray-200 bg-gray-50 px-2 py-1 font-medium">
                  {time}
                </td>

                {days.map((d, i) => {
                  const isPast = d < today;

                  return (
                    <td
                      key={i}
                      className={`
                        border border-gray-200 px-2 py-2
                        ${
                          isPast
                            ? "bg-gray-100 text-gray-300"
                            : "cursor-pointer hover:bg-blue-50"
                        }
                      `}
                      onClick={() =>
                        !isPast &&
                        onSelect?.(
                          new Date(
                            d.getFullYear(),
                            d.getMonth(),
                            d.getDate(),
                            Number(time.split(":")[0]),
                            Number(time.split(":")[1])
                          )
                        )
                      }
                    >
                      <span className="inline-block text-m-bold">○</span>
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
