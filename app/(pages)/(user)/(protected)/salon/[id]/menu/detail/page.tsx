"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import CategoryTabs from "../../../../_components/CategoryTabs";
import BottomNav from "../../../../_components/BottomNav";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";

const categories = ["ヘア", "ネイル", "まつ毛", "リラク", "エステ"];

export default function SalonMenuPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = useParams<{ id: string }>();
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const [isFavorite, setIsFavorite] = useState(false);
  const serviceImages = ["イメージ画像1", "イメージ画像2", "イメージ画像3"];
  const salonId = params.id as string;
  const menuDetailId = params.id as string;
  const reserveId = params.id as string;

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
            <button onClick={() => router.push(`/salon/${id}/menu_list`)}>
              メニュー
            </button>
          </div>

          <section className="card">
            <div className="tag-list">
              <span className="tag">カット</span>
              <span className="tag">ヘアセット</span>
            </div>

            <div className="header-row">
              <div className="text-m-bold">
                サービス名 サービス名 サービス名 サービス名
              </div>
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
              <span>¥4,500</span>
              <span>施術時間の目安:90分</span>
            </div>
            <div className="section-divider--normal" />

            <div className="salonImages">
              <div className="mainImage">イメージ画像</div>
              <div className="thumbnailGrid">
                {serviceImages.map((img, i) => (
                  <div key={i} className="thumbnail">
                    {img}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-s-medium py-2">
              サービス説明・アピール文 サービス説明・アピール文
              サービス説明・アピール文
              サービス説明・アピール文・サービス説明・アピール文
              サービス説明・アピール文 サービス説明・アピール文
              サービス説明・アピール文・サービス説明・アピール文
              サービス説明・アピール文 サービス説明・アピール文
              サービス説明・アピール文
            </p>
            <p className="text-s-medium py-2">
              注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項
            </p>
          </section>

          <div className="text-m-bold text-center">無料セットサービス</div>

          <section className="card">
            <div className="tag-list">
              <span className="tag">ケア・マニキュア</span>
            </div>

            <div className="header-row">
              <div className="text-m-bold">
                サービス名 サービス名 サービス名
              </div>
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
                <span className="line-through">¥4,500</span> → 無料！
              </span>
              <span>施術時間の目安:90分</span>
            </div>

            <div className="section-divider--normal" />
            <div className="salonImages">
              <div className="mainImage">イメージ画像</div>
              <div className="thumbnailGrid">
                {serviceImages.map((img, i) => (
                  <div key={i} className="thumbnail">
                    {img}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-s-medium py-2">
              サービス説明・アピール文 サービス説明・アピール文
              サービス説明・アピール文
              サービス説明・アピール文・サービス説明・アピール文
              サービス説明・アピール文 サービス説明・アピール文
              サービス説明・アピール文・サービス説明・アピール文
              サービス説明・アピール文 サービス説明・アピール文
              サービス説明・アピール文
            </p>
            <p className="text-s-medium py-2">
              注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項
            </p>
            <Link href={`/salon/${reserveId}/reserve`}>
              <button className="button-primary w-full">
                このメニューとセットで予約する
              </button>
            </Link>
            <div className="section-divider--normal" />

            <div className="definition-list text-s-medium">
              <div className="icon-text-row">
                <span className="icon-square" />
                <div>サロン名 サロン名 サロン名</div>
              </div>
              <div className="icon-text-row">
                <span className="icon-square" />
                <div>東京都渋谷区道玄坂1-1-1 渋谷マークシティ17F</div>
              </div>
              <div className="icon-text-row">
                <span className="icon-square" />
                <div>渋谷駅 徒歩5分</div>
              </div>
            </div>

            <Link href={`/salon/${salonId}/detail`}>
              <button className="button-secondary w-full">
                サロン詳細を見る
              </button>
            </Link>
          </section>
          <section className="card">
            <div className="tag-list">
              <span className="tag">ケア・マニキュア</span>
            </div>

            <div className="header-row">
              <div className="text-m-bold">
                サービス名 サービス名 サービス名
              </div>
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

            <div className="header-row text-m-bold">
              <span>
                <span className="line-through">¥4,500</span> → 無料！
              </span>
              <span>施術時間の目安:90分</span>
            </div>

            <div className="section-divider--normal" />
            <div className="salonImages">
              <div className="mainImage">イメージ画像</div>
              <div className="thumbnailGrid">
                {serviceImages.map((img, i) => (
                  <div key={i} className="thumbnail">
                    {img}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-s-medium py-2">
              サービス説明・アピール文 サービス説明・アピール文
              サービス説明・アピール文
              サービス説明・アピール文・サービス説明・アピール文
              サービス説明・アピール文 サービス説明・アピール文
              サービス説明・アピール文・サービス説明・アピール文
              サービス説明・アピール文 サービス説明・アピール文
              サービス説明・アピール文
            </p>
            <p className="text-s-medium py-2">
              注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項　注意事項
            </p>
            <Link href={`/salon/${reserveId}/reserve`}>
              <button className="button-primary w-full">
                このメニューとセットで予約する
              </button>
            </Link>
            <div className="section-divider--normal" />

            <div className="definition-list text-s-medium">
              <div className="icon-text-row">
                <span className="icon-square" />
                <div>サロン名 サロン名 サロン名</div>
              </div>
              <div className="icon-text-row">
                <span className="icon-square" />
                <div>東京都渋谷区道玄坂1-1-1 渋谷マークシティ17F</div>
              </div>
              <div className="icon-text-row">
                <span className="icon-square" />
                <div>渋谷駅 徒歩5分</div>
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
