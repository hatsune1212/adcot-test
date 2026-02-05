"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import { MOCK_MENUS } from "../../_components/mockMenus";
import { MOCK_SHOPS } from "../../_components/mockShops";
import { CATEGORY_TABS, CategoryKey } from "../../_components/categories";
import { useRouter } from "next/navigation";

export default function FavoriteMenuPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>("ヘア");
  const [favoriteMenuIds, setFavoriteMenuIds] = useState<number[]>([
    1, 2, 3, 4,
  ]);

  const favoriteMenus = useMemo(() => {
    return MOCK_MENUS.filter(
      (menu) =>
        favoriteMenuIds.includes(menu.id) && menu.category === selectedCategory,
    );
  }, [favoriteMenuIds, selectedCategory]);

  const toggleFavorite = (menuId: number) => {
    setFavoriteMenuIds((prev) =>
      prev.includes(menuId)
        ? prev.filter((id) => id !== menuId)
        : [...prev, menuId],
    );
  };

  const getShop = (shopId: number) => MOCK_SHOPS.find((s) => s.id === shopId);

  const truncateText = (text: string, limit = 80) =>
    text.length <= limit ? text : `${text.slice(0, limit)}...`;


  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <div className="page-tabs">
            <button data-active>メニュー</button>
            <button onClick={() => router.push(`/favorite/salon`)}>サロン</button>
          </div>

          <div className="text-s-medium mt-1">
            お気に入りメニュー {favoriteMenus.length} 件
          </div>

          {favoriteMenus.map((menu) => {
            const shop = getShop(menu.shopId);

            return (
              <section key={menu.id} className="card mt-2">
                <div className="header-row">
                  <div className="tag-list">
                    {menu.subCategory.map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    aria-label="お気に入り"
                    onClick={() => toggleFavorite(menu.id)}
                  >
                    <Heart className="w-5 h-5 fill-red-500 text-red-500" />
                  </button>
                </div>

                <h3 className="text-m-bold">{menu.title}</h3>

                <div className="header-row text-m-medium">
                  <span>¥{menu.price.toLocaleString()}</span>
                  <span>施術時間の目安：{menu.time}分</span>
                </div>

                <div className="section-divider--normal" />

                <div className="header-row text-s-medium">
                  <div>
                    <div className="icon-text-row">
                      <div className="icon-square" />
                      <div className="text-s-medium">{menu.salonName}</div>
                    </div>
                    <div className="icon-text-row">
                      <div className="icon-square" />
                      <div className="text-s-medium">
                        {shop && (
                          <div>
                            {shop.prefecture} {shop.address}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="icon-text-row">
                      <div className="icon-square" />
                      <div className="text-s-medium">
                        {shop && (
                          <div>
                            {shop.nearestStation} {shop.distance}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <Link href={`/salon/${menu.shopId}/detail`}>
                  <button className="button-secondary w-full text-[10px] py-1.5">
                    サロン詳細を見る
                  </button>
                </Link>

                <div className="section-divider--normal" />

                <div className="serviceImages">
                  {menu.picture.map((img, i) => (
                    <div key={i} className="serviceImage">
                      {img}
                    </div>
                  ))}
                </div>

                <p className="text-s-medium py-2">
                  {truncateText(menu.description)}
                </p>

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

                {menu.setMenu && (
                  <>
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

                            <div>
                              サロン名 : サロン名サロン名 サロン名サロン名
                            </div>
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
                  </>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
