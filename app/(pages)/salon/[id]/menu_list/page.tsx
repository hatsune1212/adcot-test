"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import CategoryTabs from "../../../../components/CategoryTabs";
import BottomNav from "../../../../components/BottomNav";
import Link from "next/link";
import MenuFilterModal from "./_components/MenuFilterModal";

const categories = ["ヘア", "ネイル", "まつ毛", "リラク", "エステ"];
const MENU_ITEMS = [
  "カット",
  "カラー",
  "パーマ",
  "縮毛矯正",
  "エクステ",
  "トリートメント",
  "ヘッドスパ",
  "ヘアセット",
  "着付け",
  "その他",
];
type MenuKey = (typeof MENU_ITEMS)[number];

export default function MenuListPage() {
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const router = useRouter();
  const params = useParams();
  const { id } = useParams<{ id: string }>();
  const salonId = params.id as string;
  const menuDetailId = params.id as string;
  const images = ["サービス画像1", "サービス画像2", "サービス画像3"];
  const [isFavorite, setIsFavorite] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMenus, setSelectedMenus] = useState<string[]>([]);
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const menuCountText = useMemo(() => {
    return selectedMenus.length > 0 ? selectedMenus.length : 99;
  }, [selectedMenus.length]);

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
            <button onClick={() => router.push(`/salon/${id}/salon_detail`)}>
              サロン情報
            </button>
            <button data-active disabled>
              メニュー
            </button>
          </div>

          <section className="card">
            <div className="header-row">
              <h2 className="text-m-bold">サロン名サロン名サロン名サロン名</h2>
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

            <button
              className="button-secondary w-full"
              onClick={() => setIsOpen(true)}
            >
              メニューで絞り込む
            </button>

            <MenuFilterModal
              isOpen={isOpen}
              onClose={() => setIsOpen(false)}
              menuItems={[...MENU_ITEMS]}
              selectedMenus={selectedMenus}
              onChange={(menus) => setSelectedMenus(menus as MenuKey[])}
            />

            <div className="menu-list" />

            <div className="text-s-medium">
              メニュー数 {selectedMenus.length || "99"}件
            </div>

            <section className="section-box">
              <div className="header-row">
                <div className="tag-list">
                  <span className="tag">カット</span>
                  <span className="tag">ヘアセット</span>
                </div>
                <button
                  type="button"
                  aria-label="お気に入り"
                  onClick={() => setIsFavorite((v) => !v)}
                  className={`text-m-bold leading-none
                    inline-flex items-center justify-center
                    w-5 h-5
                    ${isFavorite ? "text-red-500" : "text-gray-400"}
                  `}
                >
                  {isFavorite ? "♥" : "♡"}
                </button>
              </div>

              <h3 className="text-m-bold">サービス名サービス名サービス名</h3>

              <div className="header-row text-m-medium">
                <span>¥4,500</span>
                <span>施術時間の目安：90分</span>
              </div>

              <div className="section-divider--normal" />

              <div className="serviceImages">
                {images.map((img, index) => (
                  <div key={index} className="serviceImage">
                    {img}
                  </div>
                ))}
              </div>

              <p className="text-s-medium">
                サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文・サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文・サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文
              </p>

              <Link href={`/salon/${menuDetailId}/menu_detail`}>
                <button className="button-primary w-full">
                  メニュー詳細を見る
                </button>
              </Link>

              <div className="section-divider--normal" />

              <div className="icon-text-row text-m-bold">
                <span className="icon-square" />
                無料セットメニュー
              </div>

              <div className="setMenuGrid">
                {[1, 2].map((i) => (
                  <div key={i} className="setMenuCard">
                    <div className="text-s-medium flex flex-col gap-1">
                      <div>セットメニュー名XXXXXX</div>
                      <div className="text-m-bold">
                        通常価格 <span className="line-through">¥5,000</span> →
                        無料！
                      </div>
                      <div>施術時間の目安：90分</div>
                      <div>サロン名 サロン名</div>
                      <div>渋谷駅 徒歩5分</div>
                      <button className="button-secondary w-full">
                        セット予約する
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <Link href={`/salon/${salonId}/salon_detail`}>
              <button className="button-secondary w-full">
                サロン詳細に戻る
              </button>
            </Link>
          </section>
        </div>
      </div>

      <BottomNav activeKey="search" />
    </div>
  );
}
