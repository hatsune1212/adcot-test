"use client";

import { useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import { MOCK_MENUS } from "../../../../_components/mockMenus";
import { MOCK_SHOPS } from "../../../../_components/mockShops";

export default function SalonMenuPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const salonId = Number(params.id);
  const rawMenuId = searchParams.get("menuId");

  if (!rawMenuId) {
    return <div className="page-root">メニューが見つかりません</div>;
  }

  const menuId = Number(rawMenuId);
  const [isFavorite, setIsFavorite] = useState(false);
  const menu = MOCK_MENUS.find((m) => m.id === menuId && m.shopId === salonId);
  if (!menu) {
    return <div className="page-root">メニューが見つかりません</div>;
  }
  const setMenu = menu.setMenu;
  if (!setMenu) return null;
  const reserveId = params.id as string;
  const shop = MOCK_SHOPS.find((s) => s.id === menu.shopId);

  if (!shop) {
    return <div className="page-root">サロン情報が見つかりません</div>;
  }

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <div className="page-tabs">
            <button onClick={() => router.push(`/salon/${salonId}/detail`)}>
              サロン情報
            </button>
            <button onClick={() => router.push(`/salon/${salonId}/menu`)}>
              メニュー
            </button>
          </div>

          <section className="card">
            <div className="tag-list">
              {menu.subCategory.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>

            <div className="header-row">
              <div className="text-m-bold">{menu.title}</div>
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

            <div className="header-row text-m-medium">
              <span>¥{menu.price.toLocaleString()}</span>
              <span>施術時間の目安：{menu.time}分</span>
            </div>
            <div className="section-divider--normal" />

            <div className="salonImages">
              <div className="mainImage">イメージ画像</div>
              <div className="serviceImages">
                {menu.picture.map((img, index) => (
                  <div key={index} className="serviceImage">
                    {img}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-s-medium py-2">{menu.description}</p>
            <p className="text-s-medium py-2">{menu.precaution}</p>
          </section>

          <div className="text-m-bold text-center">無料セットサービス</div>

          <section className="card">
            <div className="tag-list">
              {setMenu.subCategory.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>

            <div className="header-row">
              <div className="text-m-bold">{setMenu.title}</div>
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

            <div className="header-row text-m-medium">
              <span className="text-m-bold">
                <span className="line-through">
                  ¥{setMenu.price.toLocaleString()}
                </span>{" "}
                → 無料！
              </span>
              <span>施術時間の目安:{setMenu.time}分</span>
            </div>

            <div className="section-divider--normal" />
            <div className="salonImages">
              <div className="mainImage">イメージ画像</div>
              <div className="thumbnailGrid">
                {setMenu.picture.map((img, i) => (
                  <div key={i} className="thumbnail">
                    {img}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-s-medium py-2">{setMenu.description}</p>
            <p className="text-s-medium py-2">{setMenu.precaution}</p>

            <Link href={`/salon/${reserveId}/reserve`}>
              <button className="button-primary w-full">
                このメニューとセットで予約する
              </button>
            </Link>
            <div className="section-divider--normal" />

            <div className="definition-list text-m-medium">
              <div className="icon-text-row">
                <span className="icon-square" />
                <div>{menu.salonName}</div>
              </div>
              <div className="icon-text-row">
                <span className="icon-square" />
                <div>{shop.address}</div>
              </div>
              <div className="icon-text-row">
                <span className="icon-square" />
                <div>{shop.distance}</div>
              </div>
            </div>

            <Link href={`/salon/${salonId}/detail`}>
              <button className="button-secondary w-full">
                サロン詳細を見る
              </button>
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
