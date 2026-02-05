"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import CategoryTabs from "../../../_components/CategoryTabs";
import Link from "next/link";
import MenuFilterModal from "./_components/MenuFilterModal";
import { Heart, MapPin } from "lucide-react";
import { MOCK_MENUS } from "../../../_components/mockMenus";
import {
  CATEGORY_TABS,
  CATEGORY_MENUS,
  CategoryKey,
} from "../../../_components/categories";

type FilterCondition = {
  categories: CategoryKey[];
  tags: string[];
};

export default function MenuListPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const categories = CATEGORY_TABS;
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>(
    categories[0],
  );
  const [filter, setFilter] = useState<FilterCondition>({
    categories: [],
    tags: [],
  });

  const [isOpen, setIsOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [mainSelectedMenus, setMainSelectedMenus] = useState<string[]>([]);
  const [setSelectedMenus, setSetSelectedMenus] = useState<
    Record<CategoryKey, string[]>
  >({
    ヘア: [],
    ネイル: [],
    まつ毛: [],
    リラク: [],
    エステ: [],
  });

  useEffect(() => {
    setFilter({ categories: [], tags: [] });
  }, [selectedCategory]);

  const visibleMenus = useMemo(() => {
    return MOCK_MENUS.filter((menu) => {
      if (menu.category !== selectedCategory) return false;
      if (filter.tags.length > 0) {
        return filter.tags.some((tag) => menu.subCategory.includes(tag));
      }
      return true;
    });
  }, [selectedCategory, filter.tags]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const truncateText = (text: string, limit = 100) =>
    text.length <= limit ? text : `${text.slice(0, limit)}...`;

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <CategoryTabs
            categories={categories}
            selected={selectedCategory}
            onSelect={(value) => setSelectedCategory(value as CategoryKey)}
          />

          <div className="page-tabs">
            <button onClick={() => router.push(`/salon/${id}/detail`)}>
              サロン情報
            </button>
            <button data-active disabled>
              メニュー
            </button>
          </div>

          <section className="card">
            <div className="header-row">
              <h2 className="text-m-medium">
                サロン名サロン名サロン名サロン名ン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サ
              </h2>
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

            <button
              className="button-secondary w-full"
              onClick={() => setIsOpen(true)}
            >
              メニューで絞り込む
            </button>
            <MenuFilterModal
              isOpen={isOpen}
              onClose={() => setIsOpen(false)}
              onApply={(condition) => {
                setFilter(condition);
                setIsOpen(false);
              }}
              setMenus={CATEGORY_MENUS}
              mainSelectedMenus={mainSelectedMenus}
              setSelectedMenus={setSelectedMenus}
              onChangeMain={setMainSelectedMenus}
              onChangeSet={setSetSelectedMenus}
            />
          </section>

          <div className="menu-list" />

          <div className="text-s-medium">
            メニュー数 {visibleMenus.length} 件
          </div>

          {visibleMenus.map((menu) => (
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

              <h3 className="text-m-bold">{menu.title}</h3>

              <div className="header-row text-m-medium">
                <span>¥{menu.price.toLocaleString()}</span>
                <span>施術時間の目安：{menu.time}分</span>
              </div>

              <div className="section-divider--normal" />

              <div className="serviceImages">
                {menu.picture.map((img, index) => (
                  <div key={index} className="serviceImage">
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
                        <span className="text-m-bold line-through">¥5,000</span>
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
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
