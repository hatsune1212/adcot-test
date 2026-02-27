"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import CategoryTabs from "../../_components/CategoryTabs";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import { CATEGORY_TABS, CategoryKey } from "@/shared/categories";
import { MOCK_MENUS } from "../../_components/mockMenus";
import { MOCK_SHOPS } from "../../_components/mockShops";

function SearchResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const searchCategory =
    (searchParams.get("category") as CategoryKey) ?? "ヘア";

  const [selectedCategory, setSelectedCategory] =
    useState<CategoryKey>(searchCategory);

  const salonName = searchParams.get("salonName") || "指定なし";
  const station = searchParams.get("station") || "指定なし";
  const date = searchParams.get("date") || "指定なし";
  const menus = searchParams.get("menus")
    ? searchParams.get("menus")!.split(",")
    : [];

  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);

  const displayMenus = MOCK_MENUS.filter(
    (menu) => menu.category === selectedCategory,
  );

  const toggleFavorite = (menuId: number) => {
    setFavoriteIds((prev) =>
      prev.includes(menuId)
        ? prev.filter((id) => id !== menuId)
        : [...prev, menuId],
    );
  };

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <CategoryTabs
            categories={CATEGORY_TABS}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />

          <section className="card">
            <div className="header-row">
              <h2 className="text-m-bold">検索内容</h2>
              <button
                className="button-secondary text-s-medium px-3 py-1"
                onClick={() => router.push("/salon")}
              >
                検索に戻る
              </button>
            </div>

            <div className="section-divider--tight" />

            <div className="text-m-medium">
              <div className="definition-list">
                <div className="definition-row">
                  <div>フリーワード</div>
                  <div>{salonName}</div>
                </div>
                <div className="definition-row">
                  <div>日付</div>
                  <div>{date}</div>
                </div>
                <div className="definition-row">
                  <div>最寄駅</div>
                  <div>{station}</div>
                </div>
                <div className="definition-row">
                  <div>メニュー</div>
                  <div className="tag-list">
                    {menus.length > 0 ? (
                      menus.map((menu) => (
                        <span key={menu} className="tag">
                          {menu}
                        </span>
                      ))
                    ) : (
                      <span>指定なし</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {displayMenus.map((menu) => {
            const shop =
              MOCK_SHOPS.find((s) => s.id === menu.shopId) ?? MOCK_SHOPS[0];

            const isFavorite = favoriteIds.includes(menu.id);

            return (
              <section key={menu.id} className="card">
                <div className="header-row">
                  <div className="tag-list">
                    {menu.subCategory.map((sub) => (
                      <span key={sub} className="tag">
                        {sub}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    aria-label="お気に入り"
                    onClick={() => toggleFavorite(menu.id)}
                    className="inline-flex items-center justify-center"
                  >
                    <Heart
                      className={`w-5 h-5 transition ${
                        isFavorite
                          ? "fill-red-500 text-red-500"
                          : "text-gray-400"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex justify-between items-start">
                  <h3 className="text-m-bold">{menu.title}</h3>
                  <div className="text-m-medium text-right">
                    <div>¥{menu.price.toLocaleString()}</div>
                    <div>時間目安：{menu.time}分</div>
                  </div>
                </div>

                <div className="section-divider--tight" />

                <div className="serviceImages gap-2 mb-2">
                  {menu.picture.map((img, index) => (
                    <div key={index} className="serviceImage">
                      {img}
                    </div>
                  ))}
                </div>

                <p className="text-s-medium">{menu.description}</p>

                <Link
                  href={{
                    pathname: `/salon/${menu.shopId}/menu/detail`,
                    query: { menuId: menu.id },
                  }}
                >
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
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="setMenuCard">
                      <div className="text-s-medium flex flex-col gap-1.5">
                        <div className="header-row">
                          <div>セットメニュー名 : XXXXXX</div>
                          <Link
                            href={{
                              pathname: `/salon/${menu.shopId}/menu/detail`,
                              query: { menuId: menu.id },
                            }}
                          >
                            <button className="button-secondary text-[10px] px-2 py-1">
                              メニュー詳細を見る
                            </button>
                          </Link>
                        </div>

                        <div>施術時間の目安：90分</div>
                        <div className="text-m-bold">
                          通常価格 :
                          <span className="text-m-bold line-through">
                            ¥5,000
                          </span>
                          <span className="text-m-bold"> → </span>
                          <span className="text-m-bold">無料！</span>
                        </div>

                        <div>サロン名 : サロン名サロン名 サロン名サロン名</div>
                        <div className="header-row">
                          <div>渋谷駅 徒歩5分 / 表参道駅 徒歩10分</div>
                          <button className="button-secondary text-[9px] flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            MAP
                          </button>
                        </div>
                        <Link href={`/salon/${menu.shopId}/reserve`}>
                          <button className="button-secondary w-full">
                            セット予約する
                          </button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="section-divider--normal" />

                <div className="icon-text-row text-m-medium">
                  <span className="icon-square" />
                  {shop.salonName}
                </div>

                <div className="header-row">
                  <div className="icon-text-row text-m-medium">
                    <span className="icon-square" />
                    {shop.nearestStation} {shop.distance}
                  </div>

                  <button className="button-secondary text-[9px] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    MAP
                  </button>
                </div>

                <Link href={`/salon/${shop.id}/detail`}>
                  <button className="button-secondary w-full">
                    サロン詳細を見る
                  </button>
                </Link>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function SearchResultPage() {
  return (
    <Suspense fallback={<div className="text-center p-10">Loading...</div>}>
      <SearchResultContent />
    </Suspense>
  )
}