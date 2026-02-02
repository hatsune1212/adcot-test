"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import CategoryTabs from "../../_components/CategoryTabs";
import BottomNav from "../../_components/BottomNav";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";

const categories = ["ヘア", "ネイル", "まつ毛", "リラク", "エステ"];

export default function SearchResultPage() {
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const router = useRouter();

  const images = ["サービス画像1", "サービス画像2", "サービス画像3"];
  const [isFavorite, setIsFavorite] = useState(false);
  const params = useParams();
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
                  <div>サロン名</div>
                  <div>サロンABC</div>
                </div>

                <div className="definition-row">
                  <div>日付</div>
                  <div>指定なし</div>
                </div>

                <div className="definition-row">
                  <div>最寄駅</div>
                  <div>渋谷</div>
                </div>

                <div className="definition-row">
                  <div>メニュー</div>
                  <div className="tag-list">
                    <span className="tag">カット</span>
                    <span className="tag">カラー</span>
                  </div>
                </div>
              </div>
            </div>

            <section className="section-box">
              <div className="header-row">
                <div className="tag-list">
                  <span className="tag">カット</span>
                  <span className="tag">カラー</span>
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

              <div className="flex justify-between items-start">
                <h3 className="text-m-bold">人気メニュー！カット／カラー</h3>

                <div className="text-m-medium text-right">
                  <div>¥4,500</div>
                  <div>時間目安：90分</div>
                </div>
              </div>
              <div className="section-divider--tight" />
              <div className="serviceImages gap-2 mb-2">
                {images.map((img, index) => (
                  <div key={index} className="serviceImage">
                    {img}
                  </div>
                ))}
              </div>

              <p className="text-s-medium">
                サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文…
              </p>

              <Link href={`/salon/${menuDetailId}/detail`}>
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
                    <div className="text-s-medium flex flex-col gap-3">
                      <div className="header-row">
                        <div>セットメニュー名XXXXXX</div>
                        <Link href={`/salon/${menuDetailId}/detail`}>
                          <button className="button-secondary text-[10px] px-2 py-1">
                            メニュー詳細を見る
                          </button>
                        </Link>
                      </div>

                      <div>施術時間の目安：90分</div>
                      <div className="text-m-bold">
                        通常価格
                        <span className="text-m-bold line-through">¥5,000</span>
                        <span className="text-m-bold"> → </span>
                        <span className="text-m-bold">無料！</span>
                      </div>

                      <div>サロン名 サロン名サロン名 サロン名サロン名</div>
                      <div className="header-row">
                        <div>渋谷駅 徒歩5分 / 表参道駅 徒歩10分</div>
                        <button className="button-secondary text-[9px] flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          MAP
                        </button>
                      </div>
                      <Link href={`/salon/${reserveId}/reserve`}>
                        <button className="button-secondary w-full">
                          セット予約する
                        </button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </section>

          <section className="card mt-1">
            <div className="icon-text-row text-m-medium">
              <span className="icon-square" />
              サロンABC
            </div>
            <div className="header-row">
              <div className="icon-text-row text-m-medium ">
                <span className="icon-square" />
                渋谷駅 徒歩5分 ／ 表参道駅 徒歩10分
              </div>
              <button className="button-secondary text-[9px] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                MAP
              </button>
            </div>

            <Link href={`/salon/${salonId}/detail`}>
              <button className="button-primary w-full">
                サロン詳細を見る
              </button>
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
