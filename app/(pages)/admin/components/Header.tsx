"use client";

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
          <div className={styles.utilityItem}>
            <div className={styles.utilityIcon} />
            <span>お知らせ</span>
          </div>
          <div className={styles.utilityItem}>
            <div className={styles.utilityIcon} />
            <span>アカウント</span>
          </div>
        </div>
      </div>
    </header>
  );
}
