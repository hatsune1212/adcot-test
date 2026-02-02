"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CommonToast from "@/components/common/toast/CommonToast";

type Station = {
  name: string;
  distance: string;
};

const STATION_MASTER = [
  { name: "東京", prefecture: "東京都" },
  { name: "東京国際クルーズターミナル", prefecture: "東京都" },
  { name: "東京テレポート", prefecture: "東京都" },
  { name: "羽田空港第1ターミナル（東京モノレール）", prefecture: "東京都" },
  { name: "羽田空港第2ターミナル（東京モノレール）", prefecture: "東京都" },
];

const MAX_STATIONS = 10;

export default function SalonBasicSettingPage() {
  const router = useRouter();

  const [isPublic, setIsPublic] = useState(false);

  const [zip1, setZip1] = useState("");
  const [zip2, setZip2] = useState("");

  const [stations, setStations] = useState<Station[]>([
    { name: "", distance: "" },
  ]);

  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [activeStationIndex, setActiveStationIndex] = useState<number | null>(
    null,
  );

  const moveStation = (from: number, to: number) => {
    if (from === to) return;
    setStations((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const removeStation = (index: number) => {
    setStations((prev) => prev.filter((_, i) => i !== index));
  };

  const updateStation = (index: number, value: Partial<Station>) => {
    setStations((prev) =>
      prev.map((s, i) => (i === index ? { ...s, ...value } : s)),
    );
  };

  const [showToast, setShowToast] = useState(false);
  useEffect(() => {
    if (!showToast) return;
    const t = setTimeout(() => setShowToast(false), 3000);
    return () => clearTimeout(t);
  }, [showToast]);

  return (
    <>
      {showToast && (
        <CommonToast
          message="保存しました"
          onClose={() => setShowToast(false)}
        />
      )}
      <div className="page-content gap-6">
        <div className="list-title-row">
          <div className="icon-square" />
          <h2 className="list-title">サロン情報</h2>
        </div>

        <div className="card p-8 grid gap-6 text-m-medium">
          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">サロン公開</div>
            <div className="flex gap-6">
              <label className="flex items-center gap-1">
                <input
                  type="radio"
                  checked={isPublic}
                  onChange={() => setIsPublic(true)}
                />
                公開
              </label>
              <label className="flex items-center gap-1">
                <input
                  type="radio"
                  checked={!isPublic}
                  onChange={() => setIsPublic(false)}
                />
                非公開
              </label>
            </div>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">サロン名</div>
            <input className="input" placeholder="サロン名を入力" />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">郵便番号</div>
            <div className="flex items-center gap-2">
              <input
                className="input w-20 text-center"
                maxLength={3}
                placeholder="000"
                value={zip1}
                onChange={(e) => setZip1(e.target.value)}
              />
              <span className="text-gray-500">-</span>
              <input
                className="input w-24 text-center"
                maxLength={4}
                placeholder="0000"
                value={zip2}
                onChange={(e) => setZip2(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">都道府県</div>
            <select className="input w-60">
              <option value="">都道府県を選択</option>
              <option>東京都</option>
              <option>神奈川県</option>
              <option>大阪府</option>
            </select>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">住所</div>
            <input className="input" placeholder="住所を入力" />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-start">
            <div className="text-gray-600 pt-2">最寄駅設定</div>

            <div className="grid gap-3">
              {/* ダイアログ */}
              {stations.map((s, i) => {
                const candidates =
                  activeStationIndex === i
                    ? STATION_MASTER.filter((st) =>
                        s.name ? st.name.includes(s.name) : true,
                      )
                    : [];

                return (
                  <div
                    key={i}
                    className="relative flex items-center gap-4"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null) {
                        moveStation(dragIndex, i);
                        setDragIndex(null);
                      }
                    }}
                  >
                    <div className="relative flex-1">
                      <input
                        className="input w-full"
                        placeholder="駅名を入力"
                        value={s.name}
                        onFocus={() => setActiveStationIndex(i)}
                        onChange={(e) =>
                          setStations((prev) =>
                            prev.map((p, idx) =>
                              idx === i ? { ...p, name: e.target.value } : p,
                            ),
                          )
                        }
                        onBlur={() =>
                          setTimeout(() => setActiveStationIndex(null), 150)
                        }
                      />

                      {candidates.length > 0 && (
                        <div
                          className="absolute z-20 mt-1 w-full bg-white border rounded shadow"
                          onMouseDown={(e) => e.preventDefault()}
                        >
                          {candidates.map((c) => (
                            <button
                              key={c.name}
                              type="button"
                              className="w-full text-left px-3 py-2 text-[12px] hover:bg-gray-100"
                              onClick={() => {
                                setStations((prev) =>
                                  prev.map((p, idx) =>
                                    idx === i ? { ...p, name: c.name } : p,
                                  ),
                                );
                                setActiveStationIndex(null);
                              }}
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-gray-200 rounded-sm" />
                                <span>{c.name}</span>
                                <span className="text-gray-400 text-[11px]">
                                  {c.prefecture}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <input
                      className="input w-40"
                      placeholder="徒歩5分"
                      value={s.distance}
                      onChange={(e) =>
                        setStations((prev) =>
                          prev.map((p, idx) =>
                            idx === i ? { ...p, distance: e.target.value } : p,
                          ),
                        )
                      }
                    />

                    <button
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-200 rounded"
                      onClick={() => removeStation(i)}
                    >
                      ×
                    </button>

                    <span
                      draggable
                      onDragStart={() => setDragIndex(i)}
                      onDragEnd={() => setDragIndex(null)}
                      className="cursor-grab text-gray-400 select-none active:cursor-grabbing"
                    >
                      ≡
                    </span>
                  </div>
                );
              })}

              <button
                type="button"
                className={`button-secondary w-40 ${
                  stations.length >= MAX_STATIONS
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
                disabled={stations.length >= MAX_STATIONS}
                onClick={() =>
                  setStations((prev) => [...prev, { name: "", distance: "" }])
                }
              >
                最寄り駅追加
              </button>
            </div>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">営業時間</div>
            <input className="input" placeholder="営業時間を入力" />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">定休日</div>
            <input className="input" placeholder="定休日を入力" />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-start">
            <div className="text-gray-600 pt-2">サロン紹介文</div>
            <textarea className="input h-32" placeholder="サロン紹介文を入力" />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-start">
            <div className="text-gray-600 pt-2">サロンからの確認事項</div>
            <textarea
              className="input h-28"
              placeholder="サロンからの確認事項を入力"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          {/* <button className="button-secondary px-6" onClick={() => router.back()}>
          閉じる
        </button> */}
          <button
            className="button-primary px-6"
            onClick={() => {
              // 本来はここで保存API or localStorage など
              setShowToast(true);
            }}
          >
            保存
          </button>
        </div>
      </div>
    </>
  );
}
