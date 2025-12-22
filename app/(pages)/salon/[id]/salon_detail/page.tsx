"use client";

import { useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import CategoryTabs from "../../../../components/CategoryTabs";
import BottomNav from "../../../../components/BottomNav";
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
              <h1 className="text-m-bold">
                サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名
              </h1>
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

            <div className="definition-list text-s-medium">
              <div className="icon-text-row">
                <span className="icon-square" />
                <div className="definition-row">
                  <div>MAP</div>
                  <div>
                    〒999-9999 東京都渋谷区道玄坂1-1-1 渋谷マークシティ17F
                  </div>
                </div>
              </div>

              <div className="icon-text-row">
                <span className="icon-square" />
                <div className="definition-row">
                  <div>アクセス</div>
                  <div>渋谷駅 徒歩5分 / 神泉駅 徒歩10分</div>
                </div>
              </div>

              <div className="icon-text-row">
                <span className="icon-square" />
                <div className="definition-row">
                  <div>設備</div>
                  <div className="tag-list">
                    <span className="tag">駐車場</span>
                    <span className="tag">保育スペース</span>
                    <span className="tag">カード支払い</span>
                    <span className="tag">漫画が充実</span>
                    <span className="tag">雑誌あり</span>
                  </div>
                </div>
              </div>

              <div className="icon-text-row">
                <span className="icon-square" />
                <div className="definition-row">
                  <div>メニュー</div>
                  <div className="tag-list">
                    <span className="tag">カット</span>
                    <span className="tag">カラー</span>
                    <span className="tag">トリートメント</span>
                    <span className="tag">パーマ</span>
                    <span className="tag">縮毛矯正</span>
                  </div>
                </div>
              </div>
            </div>

            <Link href={`/salon/${menuId}/menu_list`}>
              <button className="button-primary w-full">メニューを見る</button>
            </Link>
          </section>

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

            <h2 className="text-m-bold">サロン紹介タイトル</h2>
            <p className="text-s-medium leading-relaxed">
              サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文
            </p>

            <div className="section-divider--normal" />

            <div className="icon-text-row text-m-bold">
              <span className="icon-square" />
              <span>サロン詳細</span>
            </div>

            <div className="text-m-medium">
              <div className="definition-list">
                <div className="definition-row">
                  <div>営業時間</div>
                  <div>平日10:00〜20:00 / 土日祝10:00〜19:00</div>
                </div>

                <div className="definition-row">
                  <div>定休日</div>
                  <div>水曜日</div>
                </div>

                <div className="definition-row">
                  <div>電話</div>
                  <div>03-9999-9999</div>
                </div>

                <div className="definition-row">
                  <div>カット</div>
                  <div>¥4,500〜</div>
                </div>

                <div className="definition-row">
                  <div>支払い</div>
                  <div>現金 / PayPay / QUICPay / カード (Master、VISA)</div>
                </div>
              </div>
            </div>

            <Link href={`/salon/${menuId}/menu_list`}>
              <button className="button-primary w-full">メニューを見る</button>
            </Link>
          </section>
        </div>
      </div>

      <BottomNav activeKey="search" />
    </div>
  );
}
