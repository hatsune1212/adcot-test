"use client";

import { useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import CategoryTabs from "../../../_components/CategoryTabs";
import { Heart, MapPin } from "lucide-react";
import { MOCK_SHOPS } from "../../../_components/mockShops";
import { CATEGORY_TABS, CategoryKey } from "../../../_components/categories";

export default function SalonDetailPage() {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);
  const { id } = useParams<{ id: string }>();
  const shop = MOCK_SHOPS.find((s) => s.id === Number(id)) ?? MOCK_SHOPS[0];
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>(
    shop.category[0],
  );

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <CategoryTabs
            categories={CATEGORY_TABS}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
          <div className="page-tabs">
            <button data-active disabled>
              サロン情報
            </button>
            <button onClick={() => router.push(`/salon/${id}/menu`)}>
              メニュー
            </button>
          </div>

          <section className="card mt-1">
            <div className="header-row">
              <h2 className="text-m-medium">{shop.salonName}</h2>
              <button
                type="button"
                aria-label="お気に入り"
                onClick={() => setIsFavorite((v) => !v)}
                className="inline-flex items-center justify-center"
              >
                <Heart
                  className={`w-5 h-5 transition
      ${isFavorite ? "fill-red-500 text-red-500" : "text-gray-400"}
    `}
                />
              </button>
            </div>

            <div className="section-divider--normal" />

            <div className="icon-text-row text-m-bold px-2 py-1">
              <span className="icon-square" />
              サロン紹介
            </div>

            <div className="salonImages">
              <div className="mainImage">サロン画像</div>

              <div className="thumbnailGrid">
                {shop.picture.map((img, index) => (
                  <div key={index} className="thumbnail">
                    {img}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-s-medium leading-relaxed py-2">
              {shop.description}
            </p>
          </section>

          <div className="icon-text-row text-m-bold px-2 py-1">
            <span className="icon-square" />
            サロン情報
          </div>

          <section>
            <section className="card">
              <div className="flex flex-col gap-4 text-m-medium">
                <div className="grid grid-cols-[auto_64px_1fr_auto] gap-x-3">
                  <span className="icon-square mt-1" />
                  <div className="font-medium">住所</div>
                  <div>
                    <div>{shop.postCode} {shop.prefecture} {shop.address}</div>
                  </div>
                  <div className="flex items-start">
                    <button className="button-secondary text-[9px] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      MAP
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-1" />
                  <div className="font-medium">TEL</div>
                  <div>{shop.tel}</div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-1" />
                  <div className="font-medium">最寄駅</div>
                  <div>{shop.nearestStation} {shop.distance}</div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-1" />
                  <div className="font-medium">営業時間</div>
                  <div>
                    <div>{shop.businessHours}</div>
                  </div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-1" />
                  <div className="font-medium">定休日</div>
                  <div>{shop.holiday}</div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-1" />
                  <div className="font-medium">支払い</div>
                  <div>{shop.payment}</div>
                </div>

                <div className="grid grid-cols-[auto_64px_1fr] gap-x-3">
                  <span className="icon-square mt-1" />
                  <div className="font-medium">設備</div>
                  <div>{shop.equipment}</div>
                </div>
              </div>
            </section>
          </section>
        </div>
      </div>
    </div>
  );
}
