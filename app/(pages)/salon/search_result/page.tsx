"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CategoryTabs from "../../../components/CategoryTabs";
import BottomNav from "../../../components/BottomNav";
import styles from "./page.module.css";

const categories = ["ヘア", "ネイル", "まつ毛", "リラク", "エステ"];

export default function SearchResultPage() {
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const router = useRouter();

  const images = ["サービス画像1", "サービス画像2", "サービス画像3"];

  return (
    <div className={styles.page}>
      <div className={styles.pageInner}>
        <div className={styles.content}>
          <CategoryTabs
            categories={categories}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />

          <section className={styles.card}>
            <div className={styles.summaryHeader}>
              <div className={styles.summaryTitle}>検索内容</div>
              <button
                className={styles.backButton}
                onClick={() => router.push("/salon")}
              >
                検索に戻る
              </button>
            </div>

            <div className={styles.summaryList}>
              <div className={styles.summaryRow}>
                <div>サロン名</div>
                <div>サロンABC</div>
              </div>
              <div className={styles.summaryRow}>
                <div>日付</div>
                <div>指定なし</div>
              </div>
              <div className={styles.summaryRow}>
                <div>駅</div>
                <div>渋谷</div>
              </div>
              <div className={styles.summaryRow}>
                <div>メニュー</div>
                <div className={styles.tagList}>
                  <span className={styles.tag}>カット</span>
                  <span className={styles.tag}>カラー</span>
                </div>
              </div>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.resultHeader}>
              <div className={styles.resultTags}>
                <span className={styles.tag}>カット</span>
                <span className={styles.tag}>カラー</span>
              </div>
              <button className={styles.favorite}>♡</button>
            </div>

            <h3 className={styles.serviceTitle}>サービス名</h3>
            <div className={styles.serviceMeta}>
              <span>¥4,500</span>
              <span>施術時間の目安：90分</span>
            </div>

            <div className={styles.innerBox}>
              <div className={styles.iconTextRow}>
                <span className={styles.setMenuIcon} />
                <span>サロン名</span>
              </div>

              <div className={styles.iconTextRow}>
                <span className={styles.setMenuIcon} />
                <span>東京都 渋谷区 道玄坂 1-1-1 渋谷マークシティ17F</span>
              </div>

              <div className={styles.iconTextRow}>
                <span className={styles.setMenuIcon} />
                <span>渋谷駅 徒歩5分</span>
              </div>

              <button className={styles.buttonOutline}>サロン詳細を見る</button>
            </div>

            <div className={styles.section}>
              <div className={styles.innerBox}>
                <div className={styles.detailArea}>
                  <div className={styles.serviceImages}>
                    {images.map((img, index) => (
                      <div key={index} className={styles.serviceImage}>
                        {img}
                      </div>
                    ))}
                  </div>

                  <p className={styles.serviceDescription}>
                    サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文…
                  </p>

                  <button className={styles.buttonOutline}>
                    メニュー詳細を見る
                  </button>

                  <div className={styles.setMenuHeader}>
                    <span className={styles.setMenuIcon} />
                    無料セットメニュー
                  </div>

                  <div className={styles.setMenuGrid}>
                    {[1, 2, 3].map((i) => (
                      <div key={i} className={styles.setMenuCard}>
                        <div className={styles.setMenuRow}>
                          <div>セットメニュー名XXXXXX</div>
                          <div className={styles.setMenuPrice}>
                            通常価格
                            <span className={styles.originalPrice}>¥5,000</span>
                            <span className={styles.priceArrow}>→</span>
                            <span className={styles.freePrice}>無料！</span>
                          </div>
                          <div>施術時間の目安：90分</div>
                          <div>サロン名 サロン名</div>
                          <div>渋谷駅 徒歩5分</div>
                          <button className={styles.buttonGray}>
                            セット予約する
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <BottomNav activeKey="search" />
    </div>
  );
}
