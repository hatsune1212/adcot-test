"use client";

import styles from "./Sidebar.module.css";
import Link from "next/link";

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav}>
        <div className={styles.group}>
          <Link href="/admin/reservation" className={styles.groupHeader}>
            <div className={styles.groupLeft}>
              <div className="icon-square" />
              <div />
              <span className={styles.groupTitle}>予約</span>
            </div>
          </Link>
        </div>

        <div className={styles.group}>
          <Link href="/admin/salon" className={styles.groupHeader}>
            <div className={styles.groupLeft}>
              <div className="icon-square" />
              <div />
              <span className={styles.groupTitle}>サロン</span>
            </div>
          </Link>
        </div>

        {/* 推移先未定 */}
        <div className={styles.group}>
          <Link href="/admin/account" className={styles.groupHeader}>
            <div className={styles.groupLeft}>
              <div className="icon-square" />
              <div />
              <span className={styles.groupTitle}>管理者</span>
            </div>
          </Link>
        </div>

        <div className={styles.group}>
          <Link href="/admin/notice" className={styles.groupHeader}>
            <div className={styles.groupLeft}>
              <div className="icon-square" />
              <div />
              <span className={styles.groupTitle}>お知らせ</span>
            </div>
          </Link>
        </div>
      </nav>
    </aside>
  );
}
