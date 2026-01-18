"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import CategoryTabs from "../../../_components/CategoryTabs";
import BottomNav from "../../../_components/BottomNav";
import Link from "next/link";
import MenuFilterModal from "./_components/MenuFilterModal";

const SET_MENUS = {
  ヘア: [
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
  ],
  ネイル: [
    "ケア・マニキュア",
    "フレンチ",
    "グラデーション",
    "ワンカラー",
    "アートネイル",
    "スカルプチュア",
    "ジェルネイル",
    "その他",
  ],
  まつ毛: ["パーマ", "エクステ", "まつ毛カール", "アイブロウ", "その他"],
  リラク: [
    "整体",
    "マッサージ",
    "リフレクソロジー",
    "アロマセラピー",
    "その他",
  ],
  エステ: ["フェイシャル", "痩身", "脱毛", "ボディ", "その他"],
} as const;

export type Category = keyof typeof SET_MENUS;
export type Tag = (typeof SET_MENUS)[Category][number];

type Menu = {
  id: string;
  name: string;
  category: Category;
  tags: Tag[];
  price: number;
  duration: number;
  description: string;
};

//仮データ
const MENUS: Menu[] = [
  {
    id: "h1",
    name: "カット＋ヘアセット",
    category: "ヘア",
    tags: ["カット", "ヘアセット"],
    price: 4500,
    duration: 90,
    description:
      "骨格や髪質、ライフスタイルに合わせて丁寧にカットし、仕上げにトレンドを意識したヘアセットを行います。普段使いはもちろん、デートやお出かけ前にもおすすめの定番人気メニューです。骨格や髪質、ライフスタイルに合わせて丁寧にカットし、仕上げにトレンドを意識したヘアセットを行います。普段使いはもちろん、デートやお出かけ前にもおすすめの定番人気メニューです。",
  },
  {
    id: "h2",
    name: "前髪カット",
    category: "ヘア",
    tags: ["カット"],
    price: 1500,
    duration: 30,
    description:
      "印象を大きく左右する前髪を、顔立ちや雰囲気に合わせて細かく調整します。伸びてきた前髪のメンテナンスや、ちょっとしたイメージチェンジに最適なクイックメニューです。印象を大きく左右する前髪を、顔立ちや雰囲気に合わせて細かく調整します。伸びてきた前髪のメンテナンスや、ちょっとしたイメージチェンジに最適なクイックメニューです。",
  },
  {
    id: "h3",
    name: "カラー（全体）",
    category: "ヘア",
    tags: ["カラー"],
    price: 7000,
    duration: 120,
    description:
      "髪質やダメージレベルを見極めながら、理想の色味に仕上げる全体カラーです。透明感のあるカラーから落ち着いたトーンまで幅広く対応し、色持ちにも配慮した施術を行います。髪質やダメージレベルを見極めながら、理想の色味に仕上げる全体カラーです。透明感のあるカラーから落ち着いたトーンまで幅広く対応し、色持ちにも配慮した施術を行います。",
  },
  {
    id: "h4",
    name: "パーマ",
    category: "ヘア",
    tags: ["パーマ"],
    price: 8000,
    duration: 150,
    description:
      "自然な動きと立体感を演出するパーマメニューです。髪質やスタイリング方法に合わせて薬剤を選定し、毎日のセットが楽になるよう丁寧に仕上げます。",
  },
  {
    id: "h5",
    name: "トリートメント集中ケア",
    category: "ヘア",
    tags: ["トリートメント"],
    price: 4000,
    duration: 45,
    description:
      "ダメージが気になる髪に栄養をたっぷり補給する集中トリートメントです。パサつきや広がりを抑え、指通りの良いしなやかな髪へ導きます。",
  },
  {
    id: "n1",
    name: "ネイル ケアコース",
    category: "ネイル",
    tags: ["ケア・マニキュア"],
    price: 3000,
    duration: 60,
    description:
      "甘皮処理や爪の形を整えるなど、基本のネイルケアを丁寧に行います。自爪を美しく保ちたい方や、ネイルをお休み中のメンテナンスとしておすすめです。",
  },
  {
    id: "n2",
    name: "フレンチネイル",
    category: "ネイル",
    tags: ["フレンチ"],
    price: 5500,
    duration: 90,
    description:
      "上品で飽きのこないフレンチネイルです。カラーやラインの太さを調整し、指先がきれいに見えるデザインに仕上げます。オフィスシーンにも最適です。",
  },
  {
    id: "n3",
    name: "ジェルネイル ワンカラー",
    category: "ネイル",
    tags: ["ワンカラー", "ジェルネイル"],
    price: 5000,
    duration: 90,
    description:
      "豊富なカラーバリエーションから選べるワンカラージェルネイルです。シンプルながらもツヤ感があり、手元を美しく演出します。",
  },
  {
    id: "e1",
    name: "まつ毛パーマ",
    category: "まつ毛",
    tags: ["パーマ"],
    price: 4500,
    duration: 75,
    description:
      "自まつ毛を活かして自然なカールをつけるまつ毛パーマです。ビューラーいらずで、毎日のメイク時間を短縮したい方におすすめです。",
  },
  {
    id: "e2",
    name: "まつ毛エクステ 80本",
    category: "まつ毛",
    tags: ["エクステ"],
    price: 6000,
    duration: 90,
    description:
      "ナチュラルな仕上がりのまつ毛エクステ80本コースです。目元の印象を自然に強調したい方に向いており、初めての方にもおすすめです。",
  },
  {
    id: "r1",
    name: "全身マッサージ",
    category: "リラク",
    tags: ["マッサージ"],
    price: 6500,
    duration: 60,
    description:
      "全身の筋肉をバランスよくほぐし、日々の疲れやコリを解消するリラクゼーションメニューです。血行促進やリフレッシュ効果が期待できます。",
  },
  {
    id: "r2",
    name: "整体コース",
    category: "リラク",
    tags: ["整体"],
    price: 7000,
    duration: 60,
    description:
      "身体の歪みや姿勢のクセにアプローチし、根本から整える整体コースです。肩こりや腰痛が気になる方におすすめです。",
  },
  {
    id: "s1",
    name: "フェイシャルベーシック",
    category: "エステ",
    tags: ["フェイシャル"],
    price: 5500,
    duration: 60,
    description:
      "クレンジングから保湿まで、基本のフェイシャルケアを丁寧に行います。肌の調子を整えたい方や、エステ初心者の方におすすめです",
  },
  {
    id: "s2",
    name: "痩身ボディケア",
    category: "エステ",
    tags: ["痩身", "ボディ"],
    price: 9000,
    duration: 90,
    description:
      "気になる部位を集中的にケアする痩身ボディメニューです。マシンとハンドを組み合わせ、すっきりとしたボディラインを目指します。",
  },
];

type FilterCondition = {
  categories: Category[];
  tags: Tag[];
};

export default function MenuListPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const params = useParams();
  const categories = useMemo(() => Object.keys(SET_MENUS) as Category[], []);
  const [selectedCategory, setSelectedCategory] = useState<Category>(
    categories[0]
  );
  const [filter, setFilter] = useState<FilterCondition>({
    categories: [],
    tags: [],
  });
  const [isOpen, setIsOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  const [mainSelectedMenus, setMainSelectedMenus] = useState<Tag[]>([]);

  const [setSelectedMenus, setSetSelectedMenus] = useState<
    Record<Category, Tag[]>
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
    return MENUS.filter((menu) => {
      if (menu.category !== selectedCategory) return false;
      if (filter.tags.length > 0) {
        return filter.tags.some((tag) => menu.tags.includes(tag));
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

  const images = ["サービス画像1", "サービス画像2", "サービス画像3"];
  const reserveId = params.id as string;
  const truncateText = (text: string, limit = 100) => {
    if (text.length <= limit) return text;
    return text.slice(0, limit) + "...";
  };

  return (
    <div className="page-root">
      <div className="page-inner">
        <div className="page-content">
          <CategoryTabs
            categories={categories}
            selected={selectedCategory}
            onSelect={(value) => setSelectedCategory(value as Category)}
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
              <h2 className="text-m-medium">
                サロン名サロン名サロン名サロン名ン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サロン名サ
              </h2>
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
              onApply={(condition) => {
                setFilter(condition);
                setIsOpen(false);
              }}
              setMenus={SET_MENUS}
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

          <section className="card">
            {visibleMenus.map((menu) => (
              <section key={menu.id} className="section-box">
                <div className="header-row">
                  <div className="tag-list">
                    {menu.tags.map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                      </span>
                    ))}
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

                <h3 className="text-m-bold">{menu.name}</h3>

                <div className="header-row text-m-medium">
                  <span>¥{menu.price.toLocaleString()}</span>
                  <span>施術時間の目安：{menu.duration}分</span>
                </div>

                <div className="section-divider--normal" />

                <div className="serviceImages">
                  {images.map((img, index) => (
                    <div key={index} className="serviceImage">
                      {img}
                    </div>
                  ))}
                </div>

                <p className="text-s-medium py-2">
                  {truncateText(menu.description)}
                </p>

                <Link href={`/salon/${id}/detail`}>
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
                      <div className="text-s-medium flex flex-col gap-3">
                        <div>セットメニュー名XXXXXX</div>
                        <div className="text-m-bold">
                          通常価格 <span className="line-through">¥5,000</span>{" "}
                          → 無料！
                        </div>
                        <div>施術時間の目安：90分</div>
                        <div>サロン名 サロン名</div>
                        <div>渋谷駅 徒歩5分</div>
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
            ))}
          </section>

          <Link href={`/salon/${id}/detail`}>
            <button className="button-secondary w-full">
              サロン詳細に戻る
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
