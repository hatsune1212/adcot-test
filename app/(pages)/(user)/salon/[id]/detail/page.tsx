"use client";

import { useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import CategoryTabs from "../../../_components/CategoryTabs";
import BottomNav from "../../../_components/BottomNav";
import Link from "next/link";

const categories = ["ヘア", "ネイル", "まつ毛", "リラク", "エステ"];

export default function SalonDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const pathname = usePathname();
  const params = useParams();
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const [isFavorite, setIsFavorite] = useState(false);
  const images = ["サロン画像1", "サロン画像2", "サロン画像3"];
  const [tab, setTab] = useState<"info" | "menu">("info");
  const menuId = params.id as string;

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <CategoryTabs
            categories={categories}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
          <div className="page-tabs">
            <button data-active disabled>
              サロン情報
            </button>
            <button onClick={() => router.push(`/salon/${id}/menu_list`)}>
              メニュー
            </button>
          </div>

          <section className="card">
            <div className="header-row">
              <h2 className="text-m-medium">
                サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名
              </h2>
              <button
                type="button"
                aria-label="お気に入り"
                onClick={() => setIsFavorite((v) => !v)}
                className={`text-m-bold ${
                  isFavorite ? "text-red-500" : "text-gray-400"
                }`}
              >
                {isFavorite ? "♥" : "♡"}
              </button>
            </div>

            <div className="section-divider--normal" />

            <Link href={`/salon/${menuId}/menu`}>
              <button className="button-secondary  w-full">
                メニューを見る
              </button>
            </Link>
          </section>

          <div className="icon-text-row text-m-bold px-2 py-1">
            <span className="icon-square" />
            サロン紹介
          </div>

          <section className="card">
            <div className="salonImages">
              <div className="mainImage">サロン画像</div>

              <div className="thumbnailGrid">
                {images.map((img, index) => (
                  <div key={index} className="thumbnail">
                    {img}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-s-medium leading-relaxed py-2">
              サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文
            </p>
          </section>

          <div className="icon-text-row text-m-bold px-2 py-1">
            <span className="icon-square" />
            サロン紹介
          </div>

          <section>
            <section className="card">
              <div className="flex flex-col gap-4 text-m-medium">
                <div className="grid grid-cols-[auto_64px_1fr_auto] gap-x-3">
                  <span className="icon-square mt-[4px]" />
                  <div className="font-medium">住所</div>
                  <div>
                    <div>〒999-9999 東京都 渋谷区 道玄坂</div>
                    <div className="mt-1">住所住所住所住所</div>
                  </div>
                  <div className="flex items-start">
                    <button className="button-secondary text-[9px]">
                      📍MAP
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-[4px]" />
                  <div className="font-medium">TEL</div>
                  <div>0312345678</div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-[4px]" />
                  <div className="font-medium">最寄駅</div>
                  <div>渋谷駅 徒歩5分 / 神仙駅 徒歩10分</div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-[4px]" />
                  <div className="font-medium">営業時間</div>
                  <div>
                    <div>平日 10:00 〜 20:00</div>
                    <div className="mt-1">土日祝日 10:00 〜 19:00</div>
                  </div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-[4px]" />
                  <div className="font-medium">定休日</div>
                  <div>水曜日</div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-[4px]" />
                  <div className="font-medium">支払い</div>
                  <div>現金 / PayPay / QuicPay / カード（Master、VISA）</div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-[4px]" />
                  <div className="font-medium">設備</div>
                  <div>駐車場4台 / 保育スペースあり</div>
                </div>
              </div>
            </section>
          </section>
          <Link href={`/salon/${menuId}/menu`}>
            <button className="button-primary w-full">メニューを見る</button>
          </Link>
        </div>
      </div>
    </div>
  );
}
