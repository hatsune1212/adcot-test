"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Station = {
  name: string;
  distance: string;
};

export default function SalonBasicSettingPage() {
  const router = useRouter();
  const [isPublic, setIsPublic] = useState(true);
  const [stations, setStations] = useState<
    { name: string; distance: string }[]
  >([
    { name: "青山一丁目駅", distance: "徒歩5分" },
    { name: "表参道駅", distance: "徒歩10分" },
    { name: "", distance: "" },
  ]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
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
  const MAX_STATIONS = 10;

  return (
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
          <input className="input" placeholder="郵便番号を入力" />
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
            {stations.map((s, i) => (
              <div
                key={i}
                className="flex items-center gap-4"
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null) {
                    moveStation(dragIndex, i);
                    setDragIndex(null);
                  }
                }}
              >
                <input
                  className="input flex-1"
                  placeholder="駅名を入力"
                  value={s.name}
                  onChange={(e) =>
                    setStations((prev) =>
                      prev.map((p, idx) =>
                        idx === i ? { ...p, name: e.target.value } : p
                      )
                    )
                  }
                />

                <input
                  className="input w-40"
                  placeholder="距離目安を入力"
                  value={s.distance}
                  onChange={(e) =>
                    setStations((prev) =>
                      prev.map((p, idx) =>
                        idx === i ? { ...p, distance: e.target.value } : p
                      )
                    )
                  }
                />

                <button
                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-300"
                  onClick={() => removeStation(i)}
                  aria-label="削除"
                >
                  ×
                </button>

                <span
                  draggable
                  onDragStart={() => setDragIndex(i)}
                  onDragEnd={() => setDragIndex(null)}
                  className="cursor-grab text-gray-400 select-none active:cursor-grabbing"
                  title="ドラッグして並び替え"
                >
                  ≡
                </span>
              </div>
            ))}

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

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-gray-600">支払方法</div>
          <input className="input" placeholder="支払い方法を入力" />
        </div>

        <div className="grid grid-cols-[200px_1fr] items-center">
          <div className="text-gray-600">設備など</div>
          <input className="input" placeholder="設備情報を入力" />
        </div>

        <div className="grid grid-cols-[200px_1fr] items-start">
          <div className="text-gray-600 pt-2">サロン画像</div>
          <div className="border border-dashed rounded-md p-6 text-center text-gray-400">
            ファイルをアップロード
          </div>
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

      <div className="flex justify-between">
        <button className="button-secondary px-6">削除</button>

        <div className="flex gap-3">
          <button
            className="button-secondary px-6"
            onClick={() => router.back()}
          >
            閉じる
          </button>
          <button className="button-primary px-6">保存</button>
        </div>
      </div>
    </div>
  );
}
