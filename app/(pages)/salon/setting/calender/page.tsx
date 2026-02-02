"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CommonCloseConf from "@/components/common/modal/CommonCloseConf";

const DAYS = ["月", "火", "水", "木", "金", "土", "日"];

const buildTimes = (start: string, end: string) => {
  const toMin = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const res: string[] = [];
  for (let m = toMin(start); m <= toMin(end); m += 30) {
    const h = Math.floor(m / 60);
    const mm = m % 60;
    res.push(`${String(h).padStart(2, "0")}:${mm === 0 ? "00" : "30"}`);
  }
  return res;
};

export default function CalendarSettingPage() {
  const router = useRouter();

  const [openTime, setOpenTime] = useState("07:00");
  const [closeTime, setCloseTime] = useState("21:00");
  const [lastAcceptTime, setLastAcceptTime] = useState("20:00");
  const [closedDaysDraft, setClosedDaysDraft] = useState<number[]>([]);
  const [closedDaysApplied, setClosedDaysApplied] = useState<number[]>([]);
  const [holidayInput, setHolidayInput] = useState("");
  const [holidays, setHolidays] = useState<string[]>([]);

  const times = useMemo(
    () => buildTimes(openTime, lastAcceptTime),
    [openTime, lastAcceptTime],
  );

  const [calendar, setCalendar] = useState<boolean[][]>(
    times.map(() => DAYS.map(() => true)),
  );

  const toggleCell = (tIdx: number, dIdx: number) => {
    setDirty(true);
    setCalendar((prev) =>
      prev.map((row, ti) =>
        ti === tIdx ? row.map((c, di) => (di === dIdx ? !c : c)) : row,
      ),
    );
  };

  const getDayIndexFromDate = (date: string) => {
    const d = new Date(date);
    // JS: 日曜=0 → 月曜=0 に変換
    return (d.getDay() + 6) % 7;
  };

  const [dirty, setDirty] = useState(false);
  const [openCloseConf, setOpenCloseConf] = useState(false);

  return (
    <div className="page-content gap-6">
      <div className="list-title-row">
        <div className="icon-square" />
        <h2 className="list-title">予約カレンダー設定</h2>
      </div>

      <div className="card p-6 grid gap-5 text-m-medium">
        <div className="flex items-center gap-2">
          <div className="icon-square" />
          <div className="text-m-bold">基本設定</div>
        </div>
        <div className="pl-6 grid gap-5">
          <div className="grid grid-cols-[160px_1fr] items-center">
            <div className="text-gray-600">営業時間</div>
            <div className="flex gap-2 items-center">
              <input
                className="input w-24"
                value={openTime}
                onChange={(e) => {
                  setOpenTime(e.target.value);
                  setDirty(true);
                }}
              />
              〜
              <input
                className="input w-24"
                value={closeTime}
                onChange={(e) => {
                  setCloseTime(e.target.value);
                  setDirty(true);
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-[160px_1fr] items-center">
            <div className="text-gray-600">最終予約受付時間</div>
            <input
              className="input w-24"
              value={lastAcceptTime}
              onChange={(e) => {
                setLastAcceptTime(e.target.value);
                setDirty(true);
              }}
            />
          </div>

          <div className="grid grid-cols-[160px_1fr] items-start">
            <div className="text-gray-600 pt-1">定休日</div>
            <div className="flex gap-4 flex-wrap">
              {DAYS.map((d, i) => (
                <label key={d} className="flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={closedDaysDraft.includes(i)}
                    onChange={() => {
                      setDirty(true);
                      setClosedDaysDraft((prev) =>
                        prev.includes(i)
                          ? prev.filter((x) => x !== i)
                          : [...prev, i],
                      );
                    }}
                  />
                  {d}曜
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[160px_1fr] items-start">
            <div className="text-gray-600 pt-2">休日</div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <input
                  type="date"
                  className="input w-44"
                  value={holidayInput}
                  onChange={(e) => {
                    setHolidayInput(e.target.value);
                    setDirty(true);
                  }}
                />
                <button
                  className="button-secondary px-5"
                  onClick={() => {
                    if (!holidayInput) return;
                    setHolidays((prev) =>
                      prev.includes(holidayInput)
                        ? prev
                        : [...prev, holidayInput],
                    );
                    setHolidayInput("");
                  }}
                >
                  追加
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                {holidays.map((h) => (
                  <div
                    key={h}
                    className="flex items-center gap-2
                     bg-gray-200 rounded-full
                     px-5 py-2
                     text-m-medium font-medium"
                  >
                    {h}
                    <button
                      className="text-gray-600 hover:text-black"
                      onClick={() => {
                        setDirty(true);
                        setHolidays((prev) => prev.filter((x) => x !== h));
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <button
            className="button-secondary w-20"
            onClick={() => {
              setClosedDaysDraft([]);
              setClosedDaysApplied([]);
              setHolidays([]);
              setCalendar(times.map(() => DAYS.map(() => true)));
            }}
          >
            クリア
          </button>

          <button
            className="button-primary w-60"
            onClick={() => {
              setClosedDaysApplied(closedDaysDraft);

              const holidayDayIndexes = holidays.map((h) => {
                const d = new Date(h);
                return (d.getDay() + 6) % 7; // 月=0
              });

              const blockedDays = new Set([
                ...closedDaysDraft,
                ...holidayDayIndexes,
              ]);

              setCalendar((prev) =>
                prev.map((row) => row.map((_, dIdx) => !blockedDays.has(dIdx))),
              );
            }}
          >
            カレンダー設定に反映
          </button>
        </div>
      </div>

      <div className="card p-6 grid gap-4 text-m-medium">
        <div className="text-m-bold">カレンダー設定</div>

        <div className="overflow-x-auto">
          <table className="w-full border border-gray-200 text-center">
            <thead>
              <tr>
                <th className="border px-2 py-1 w-20">時間</th>
                {DAYS.map((d, i) => (
                  <th
                    key={d}
                    className={`border px-2 py-1 ${
                      closedDaysApplied.includes(i)
                        ? "bg-gray-200 text-gray-500"
                        : ""
                    }`}
                  >
                    {d}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {times.map((time, tIdx) => (
                <tr key={time}>
                  <td className="border px-2 py-1">{time}</td>
                  {DAYS.map((_, dIdx) => (
                    <td
                      key={dIdx}
                      className={`border px-2 py-1 cursor-pointer ${
                        closedDaysApplied.includes(dIdx)
                          ? "bg-gray-200"
                          : "hover:bg-gray-50"
                      }`}
                      onClick={() => toggleCell(tIdx, dIdx)}
                    >
                      {calendar[tIdx]?.[dIdx] ? "◎" : "×"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          className="button-secondary px-6"
          onClick={() => {
            if (dirty) {
              setOpenCloseConf(true);
            } else {
              router.push("../menu");
            }
          }}
        >
          閉じる
        </button>
        <button
          className="button-primary px-6"
          onClick={() => {
            sessionStorage.setItem(
              "toast",
              JSON.stringify({ message: "保存しました" }),
            );
            router.push("../menu");
          }}
        >
          保存
        </button>
      </div>
      <CommonCloseConf
        isOpen={openCloseConf}
        onCancel={() => setOpenCloseConf(false)}
        onExit={() => {
          setOpenCloseConf(false);
          router.push("../menu");
        }}
      />
    </div>
  );
}
