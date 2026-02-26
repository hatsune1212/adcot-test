"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CommonToast from "@/components/common/toast/CommonToast";
import { PaymentMethod, Prefecture } from "@prisma/client";
import {
  getSalonBasicSetting,
  saveSalonBasicSetting,
} from "@/actions/salon/setting";
import { PREFECTURE_OPTIONS } from "@/shared/prefectures";
import { getCalendarSetting } from "@/actions/salon/calendar";

type Station = {
  name: string;
  distance: string;
};

type SalonImage = {
  id: string;
  file: File;
  url: string;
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
  const [name, setName] = useState("");

  const [zip1, setZip1] = useState("");
  const [zip2, setZip2] = useState("");
  const [prefecture, setPrefecture] = useState<Prefecture | "">("");
  const [address, setAddress] = useState("");
  const [tel, setTel] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | "">("");
  const [url, setUrl] = useState("")
  const [equipment, setEquipment] = useState("");
  const [picture, setPicture] = useState("");
  const [images, setImages] = useState<SalonImage[]>([]);
  const [description, setDescription] = useState("");
  const [precaution, setPrecaution] = useState("");
  const [businessHoursText, setBusinessHoursText] = useState("");
  const [regularHolidaysText, setRegularHolidaysText] = useState("");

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

  const addImages = (files: File[]) => {
    if (files.length === 0) return;
    const next = files.map((file) => ({
      id: crypto.randomUUID(),
      file,
      url: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...next]);
    if (!picture) {
      setPicture(files[0].name);
    }
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((x) => x.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((x) => x.id !== id);
    });
    if (images.length <= 1) {
      setPicture("");
    }
  };

  const moveImageByDrag = (from: number, to: number) => {
    if (from === to) return;
    setImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const [showToast, setShowToast] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!showToast) return;
    const t = setTimeout(() => setShowToast(false), 3000);
    return () => clearTimeout(t);
  }, [showToast]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const response = await getSalonBasicSetting();
      setLoading(false);
      if (response.code !== 200 || !response.data) {
        alert(response.message ?? "サロン情報の取得に失敗しました。");
        return;
      }

      setIsPublic(response.data.isPublic);
      setName(response.data.name);
      const postCode = response.data.postCode ?? "";
      const [z1, z2] = postCode.split("-");
      setZip1(z1 ?? "");
      setZip2(z2 ?? "");
      setPrefecture(response.data.prefecture ?? "");
      setAddress(response.data.address ?? "");
      setTel(response.data.tel ?? "");
      setPaymentMethod(response.data.paymentMethod ?? "");
      setUrl(response.data.url ?? "");
      setEquipment(response.data.equipment ?? "");
      setPicture(response.data.picture ?? "");
      if (response.data.picture) {
        const nameFromUrl =
          response.data.picture.split("/").pop() ?? "salon_image";
        setImages([
          {
            id: "existing",
            file: new File([], nameFromUrl),
            url: response.data.picture,
          },
        ]);
      } else {
        setImages([]);
      }
      setDescription(response.data.description ?? "");
      setPrecaution(response.data.precaution ?? "");
      setStations(
        response.data.station.length > 0
          ? response.data.station
          : [{ name: "", distance: "" }],
      );

      const calendar = await getCalendarSetting();
      if (calendar.code === 200 && calendar.data) {
        setBusinessHoursText(
          `${calendar.data.openTime}〜${calendar.data.closeTime}`,
        );
        const dayLabels = ["月", "火", "水", "木", "金", "土", "日"];
        const days = calendar.data.regularHolidays
          .map((i) => dayLabels[i])
          .filter(Boolean);
        setRegularHolidaysText(
          days.length > 0 ? `${days.join(" / ")}曜` : "—",
        );
      }
    };

    load();
  }, []);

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
            <input
              className="input"
              placeholder="サロン名を入力"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">郵便番号</div>
            <div className="flex items-center gap-2">
              <input
                className="input w-20 text-center"
                maxLength={3}
                placeholder="000"
                value={zip1}
                onChange={(e) => setZip1(e.target.value.replace(/[^\d]/g, ""))}
              />
              <span className="text-gray-500">-</span>
              <input
                className="input w-24 text-center"
                maxLength={4}
                placeholder="0000"
                value={zip2}
                onChange={(e) => setZip2(e.target.value.replace(/[^\d]/g, ""))}
              />
            </div>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">都道府県</div>
            <select
              className="input w-60"
              value={prefecture}
              onChange={(e) => setPrefecture(e.target.value as Prefecture)}
            >
              <option value="">都道府県を選択</option>
              {prefecture &&
                !PREFECTURE_OPTIONS.some((o) => o.value === prefecture) && (
                  <option value={prefecture}>{prefecture}</option>
                )}
              {PREFECTURE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">住所</div>
            <input
              className="input"
              placeholder="住所を入力"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">電話番号</div>
            <input
              className="input"
              placeholder="電話番号を入力"
              value={tel}
              onChange={(e) => setTel(e.target.value.replace(/[^\d]/g, ""))}
            />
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
            <input
              className="input"
              placeholder="営業時間を入力"
              value={businessHoursText}
              readOnly
            />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">定休日</div>
            <input
              className="input"
              placeholder="定休日を入力"
              value={regularHolidaysText}
              readOnly
            />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">支払方法</div>
            <select
              className="input w-60"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
            >
              <option value="">支払方法を選択</option>
              <option value={PaymentMethod.Cash}>現金</option>
              <option value={PaymentMethod.Card}>カード</option>
              <option value={PaymentMethod.PayPay}>PayPay</option>
            </select>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">会社HPのURL</div>
            <input
              className="input"
              placeholder="会社HPのURLを入力"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-center">
            <div className="text-gray-600">設備など</div>
            <input
              className="input"
              placeholder="設備などを入力"
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-start">
            <div className="text-gray-600 pt-2">サロン画像</div>

            <div className="grid gap-4">
              <label className="border border-dashed rounded-md p-6 text-center text-gray-400 cursor-pointer hover:bg-gray-50">
                <div className="text-m-medium text-gray-500">
                  ファイルをアップロード（jpg, png, webp）
                </div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    addImages(files);
                    e.currentTarget.value = "";
                  }}
                />
              </label>

              {images.length > 0 && (
                <div className="grid gap-2">
                  {images.map((img, i) => (
                    <div key={img.id}>
                      <div
                        className="flex items-center justify-between gap-4 px-3 py-2 border rounded-md bg-white"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragIndex !== null) {
                            moveImageByDrag(dragIndex, i);
                            setDragIndex(null);
                          }
                        }}
                      >
                        <div className="text-gray-700">{img.file.name}</div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            className="button-secondary button-xs"
                            onClick={() => window.open(img.url, "_blank")}
                          >
                            プレビュー
                          </button>

                          <button
                            type="button"
                            className="text-[18px] text-gray-500 hover:text-gray-700"
                            aria-label="削除"
                            onClick={() => removeImage(img.id)}
                          >
                            ×
                          </button>

                          <span
                            draggable
                            onDragStart={() => setDragIndex(i)}
                            onDragEnd={() => setDragIndex(null)}
                            className="text-[18px] text-gray-400 cursor-grab active:cursor-grabbing select-none"
                            aria-label="並び替え"
                            title="ドラッグして並び替え"
                          >
                            ≡
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {images.length === 0 && (
                <div className="text-s-medium text-gray-400">
                  ※ 画像が未登録です
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-[200px_1fr] items-start">
            <div className="text-gray-600 pt-2">サロン紹介文</div>
            <textarea
              className="input h-32"
              placeholder="サロン紹介文を入力"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-[200px_1fr] items-start">
            <div className="text-gray-600 pt-2">サロンからの確認事項</div>
            <textarea
              className="input h-28"
              placeholder="サロンからの確認事項を入力"
              value={precaution}
              onChange={(e) => setPrecaution(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          {/* <button className="button-secondary px-6" onClick={() => router.back()}>
          閉じる
        </button> */}
          <button
            className="button-primary px-6"
            disabled={loading}
            onClick={async () => {
              const postCode =
                zip1 && zip2 ? `${zip1}-${zip2}` : zip1 || zip2 ? zip1 + zip2 : null;
              const response = await saveSalonBasicSetting({
                isPublic,
                name: name.trim(),
                postCode,
                prefecture: prefecture || null,
                address: address.trim() || null,
                tel: tel.trim() || null,
                paymentMethod: paymentMethod || null,
                url: url.trim() || null,
                equipment: equipment.trim() || null,
                picture: images[0]?.file?.name || picture.trim() || null,
                station: stations.filter(
                  (s) => s.name.trim() || s.distance.trim(),
                ),
                description: description.trim() || null,
                precaution: precaution.trim() || null,
              });

              if (response.code !== 200) {
                alert(response.message ?? "保存に失敗しました。");
                return;
              }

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
