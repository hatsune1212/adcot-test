"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const DAYS = ["月曜", "火曜", "水曜", "木曜", "金曜", "土曜", "日曜"];
const TIMES = [
  "7:00",
  "7:30",
  "8:00",
  "8:30",
  "9:00",
  "9:30",
  "10:00",
  "10:30",
];

type CalendarCell = boolean; // true: ○ / false: ×

export default function CalendarSettingPage() {
  const router = useRouter();

  const [calendar, setCalendar] = useState<CalendarCell[][]>(
    TIMES.map(() => DAYS.map(() => false))
  );

  const toggleCell = (timeIndex: number, dayIndex: number) => {
    setCalendar((prev) =>
      prev.map((row, tIdx) =>
        tIdx === timeIndex
          ? row.map((cell, dIdx) => (dIdx === dayIndex ? !cell : cell))
          : row
      )
    );
  };

  const [holidays, setHolidays] = useState<string[]>([
    "2026-01-01",
    "2026-01-02",
    "",
  ]);

  return (
    <div className="page-content gap-6">
      <div className="list-title-row">
        <div className="icon-square" />
        <h2 className="list-title">予約カレンダー設定</h2>
      </div>

      <div className="card p-6 grid gap-4 text-m-medium">
        <div className="text-center font-medium">予約カレンダー基本設定</div>

        <div className="overflow-x-auto">
          <table className="w-full border border-gray-200 text-center">
            <thead>
              <tr>
                <th className="border border-gray-300 px-2 py-1 w-24">日時</th>
                {DAYS.map((d) => (
                  <th
                    key={d}
                    className="border border-gray-300 px-2 py-1 font-medium-bold"
                  >
                    {d}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {TIMES.map((time, tIdx) => (
                <tr key={time}>
                  <td className="border border-gray-300 px-2 py-1">{time}</td>

                  {DAYS.map((_, dIdx) => (
                    <td
                      key={dIdx}
                      className="border border-gray-200 px-2 py-1 cursor-pointer hover:bg-gray-50 text-medium"
                      onClick={() => toggleCell(tIdx, dIdx)}
                    >
                      {calendar[tIdx][dIdx] ? "○" : "×"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card p-6 grid gap-4 text-m-medium">
        <div className="text-center font-medium">予約カレンダー休日設定</div>

        <div className="grid gap-3">
          {holidays.map((h, i) => (
            <div
              key={i}
              className="grid grid-cols-[80px_240px_100px] items-center gap-4"
            >
              <div>{`休日${i + 1}`}</div>

              <input
                type="date"
                className="input"
                value={h}
                onChange={(e) =>
                  setHolidays((prev) =>
                    prev.map((v, idx) => (idx === i ? e.target.value : v))
                  )
                }
              />

              <button
                className="button-secondary"
                onClick={() =>
                  setHolidays((prev) => prev.filter((_, idx) => idx !== i))
                }
              >
                削除
              </button>
            </div>
          ))}

          <button
            className="button-secondary w-40 mx-auto"
            onClick={() => setHolidays((prev) => [...prev, ""])}
          >
            ＋ 休日の追加
          </button>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button className="button-secondary px-6" onClick={() => router.back()}>
          閉じる
        </button>
        <button className="button-primary px-6">保存</button>
      </div>
    </div>
  );
}
