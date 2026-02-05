"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import { MOCK_SHOPS } from "../../_components/mockShops";
import { CATEGORY_TABS, CategoryKey } from "../../_components/categories";
import { useRouter } from "next/navigation";

export default function FavoriteSalonPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>("ヘア");
  const [favoriteShopIds, setFavoriteShopIds] = useState<number[]>([1, 2, 3]);

  const favoriteSalons = useMemo(() => {
    return MOCK_SHOPS.filter(
      (shop) =>
        favoriteShopIds.includes(shop.id) &&
        shop.category.includes(selectedCategory),
    );
  }, [favoriteShopIds, selectedCategory]);

  const toggleFavorite = (shopId: number) => {
    setFavoriteShopIds((prev) =>
      prev.includes(shopId)
        ? prev.filter((id) => id !== shopId)
        : [...prev, shopId],
    );
  };

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <div className="page-tabs">
            <button onClick={() => router.push(`/favorite/menu`)}>
              メニュー
            </button>
            <button data-active>サロン</button>
          </div>

          <div className="text-s-medium mt-2">
            お気に入りサロン {favoriteSalons.length} 件
          </div>

          {favoriteSalons.map((shop) => (
            <section key={shop.id} className="card mt-1">
              <div className="header-row">
                <h3 className="text-m-bold">{shop.salonName}</h3>
                <button
                  type="button"
                  aria-label="お気に入り"
                  onClick={() => toggleFavorite(shop.id)}
                >
                  <Heart className="w-5 h-5 fill-red-500 text-red-500" />
                </button>
              </div>

              <div className="section-divider--normal" />
              <div className="flex flex-col gap-4 text-m-medium">
                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-1" />
                  <div className="font-medium">住所</div>
                  <div>{shop.address}</div>
                </div>
                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-1" />
                  <div className="font-medium">アクセス</div>
                  <div>
                    {shop.nearestStation} {shop.distance}
                  </div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-1" />
                  <div className="font-medium">設備</div>
                  <div>
                    {shop.equipment.split("・").map((item) => (
                      <span key={item} className="tag">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-1" />
                  <div className="font-medium">メニュー</div>
                  <div>
                    {shop.category.map((c) => (
                      <span key={c} className="tag">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <Link href={`/salon/${shop.id}/detail`}>
                <button className="button-secondary w-full mt-2">
                  サロン詳細を見る
                </button>
              </Link>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
