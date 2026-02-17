"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CommonCloseConf from "@/components/common/modal/CommonCloseConf";
import {
  getCalendarSetting,
  saveCalendarSetting,
} from "@/actions/salon/calendar";

const DAYS = ["月", "火", "水", "木", "金", "土", "日"];

const toMin = (t: string) => {
  if (t === "24:00") return 24 * 60;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

const buildTimes = (start: string, end: string) => {
  const res: string[] = [];
  for (let m = toMin(start); m <= toMin(end); m += 30) {
    const h = Math.floor(m / 60);
    const mm = m % 60;
    if (h === 24 && mm === 0) {
      res.push("24:00");
    } else {
      res.push(`${String(h).padStart(2, "0")}:${mm === 0 ? "00" : "30"}`);
    }
  }
  return res;
};

const buildTimeOptions = () =>
  Array.from({ length: 49 }, (_, i) => {
    const total = i * 30;
    const h = Math.floor(total / 60);
    const m = total % 60;
    if (h === 24 && m === 0) return "24:00";
    return `${String(h).padStart(2, "0")}:${m === 0 ? "00" : "30"}`;
  });

export default function CalendarSettingPage() {
  const router = useRouter();

  const [openTime, setOpenTime] = useState("07:00");
  const [closeTime, setCloseTime] = useState("19:00");
  const [lastAcceptTime, setLastAcceptTime] = useState("19:00");
  const [appliedRange, setAppliedRange] = useState({
    start: "07:00",
    end: "19:00",
  });
  const [closedDaysDraft, setClosedDaysDraft] = useState<number[]>([]);
  const [closedDaysApplied, setClosedDaysApplied] = useState<number[]>([]);
  const [holidayInput, setHolidayInput] = useState("");
  const [holidays, setHolidays] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const timeOptions = useMemo(() => buildTimeOptions(), []);

  const times = useMemo(
    () => buildTimes(appliedRange.start, appliedRange.end),
    [appliedRange],
  );

  const [calendar, setCalendar] = useState<boolean[][]>(() =>
    buildTimes("07:00", "19:00").map(() => DAYS.map(() => true)),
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

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const response = await getCalendarSetting();
      setLoading(false);
      if (response.code !== 200 || !response.data) {
        alert(response.message ?? "カレンダー設定の取得に失敗しました。");
        return;
      }

      setOpenTime(response.data.openTime);
      setCloseTime(response.data.closeTime);
      setLastAcceptTime(response.data.lastAcceptTime);
      setClosedDaysDraft(response.data.regularHolidays);
      setClosedDaysApplied(response.data.regularHolidays);
      setHolidays(response.data.specialHolidays);

      if (response.data.calendar?.times?.length) {
        setAppliedRange({
          start: response.data.calendar.times[0] ?? "07:00",
          end:
            response.data.calendar.times[response.data.calendar.times.length - 1] ??
            "19:00",
        });
        setCalendar(response.data.calendar.matrix);
      } else {
        setAppliedRange({ start: "07:00", end: "19:00" });
        setCalendar(
          buildTimes("07:00", "19:00").map(() => DAYS.map(() => true)),
        );
      }
    };

    load();
  }, []);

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
              <select
                className="input w-28"
                value={openTime}
                onChange={(e) => {
                  setOpenTime(e.target.value);
                  setDirty(true);
                }}
              >
                {timeOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              〜
              <select
                className="input w-28"
                value={closeTime}
                onChange={(e) => {
                  setCloseTime(e.target.value);
                  setDirty(true);
                }}
              >
                {timeOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-[160px_1fr] items-center">
            <div className="text-gray-600">最終予約受付時間</div>
            <select
              className="input w-28"
              value={lastAcceptTime}
              onChange={(e) => {
                setLastAcceptTime(e.target.value);
                setDirty(true);
              }}
            >
              {timeOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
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
              setOpenTime("07:00");
              setCloseTime("19:00");
              setLastAcceptTime("19:00");
              setAppliedRange({ start: "07:00", end: "19:00" });
              setClosedDaysDraft([]);
              setClosedDaysApplied([]);
              setHolidays([]);
              setHolidayInput("");
              setCalendar(buildTimes("07:00", "19:00").map(() => DAYS.map(() => true)));
            }}
          >
            クリア
          </button>

          <button
            className="button-primary w-60"
            onClick={() => {
              setClosedDaysApplied(closedDaysDraft);

              setCalendar((prev) => {
                const nextTimes = buildTimes(openTime, lastAcceptTime);
                const existingMap = new Map(
                  times.map((t, i) => [t, prev[i] ?? DAYS.map(() => true)]),
                );
                setAppliedRange({ start: openTime, end: lastAcceptTime });
                return nextTimes.map((t) => {
                  const row = existingMap.get(t) ?? DAYS.map(() => true);
                  return row.map((cell, dIdx) =>
                    closedDaysDraft.includes(dIdx) ? false : cell,
                  );
                });
              });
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
          disabled={loading}
          onClick={async () => {
            const response = await saveCalendarSetting({
              openTime,
              closeTime,
              lastAcceptTime,
              regularHolidays:
                closedDaysApplied.length > 0
                  ? closedDaysApplied
                  : closedDaysDraft,
              specialHolidays: holidays,
              calendar: {
                times,
                matrix: calendar,
              },
            });

            if (response.code !== 200) {
              alert(response.message ?? "保存に失敗しました。");
              return;
            }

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
