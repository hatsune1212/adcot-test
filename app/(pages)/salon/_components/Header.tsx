"use client";

import Link from "next/link";
import styles from "./Header.module.css";

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.logoBox}>LOGO</div>

        <div className={styles.utility}>
          <div className={styles.utilityItem}>
            <div className={styles.utilityIcon} />
            <span>ご利用ガイド</span>
          </div>

          <Link href="./notice" className={styles.utilityItem}>
            <div className={styles.utilityIcon} />
            <span>お知らせ</span>
          </Link>

          {/* サロンアカウントページ未定 */}
          <Link href="./account" className={styles.utilityItem}>
            <div className={styles.utilityIcon} />
            <span>アカウント</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
