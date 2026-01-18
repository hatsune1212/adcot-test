"use client";

import { useState } from "react";
import styles from "./Sidebar.module.css";
import Link from "next/link";

export default function Sidebar() {
  const [openSalon, setOpenSalon] = useState(true);

  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav}>
        {/* 予約 */}
        <div className={styles.group}>
          <Link href="/salon/reservation" className={styles.groupHeader}>
            <div className={styles.groupLeft}>
              <div className="icon-square" />
              <div />
              <span className={styles.groupTitle}>予約</span>
            </div>
          </Link>
        </div>

        {/* メニュー */}
        <div className={styles.group}>
          <Link href="/salon/menu" className={styles.groupHeader}>
            <div className={styles.groupLeft}>
              <div className="icon-square" />
              <div />
              <span className={styles.groupTitle}>メニュー</span>
            </div>
          </Link>
        </div>

        {/* サロン設定 */}
        <div className={styles.group}>
          <div
            className={styles.groupHeader}
            onClick={() => setOpenSalon(!openSalon)}
          >
            <div className={styles.groupLeft}>
              <div className="icon-square" />
              <div />
              <span className={styles.groupTitle}>サロン設定</span>
            </div>
            <span className={styles.chevron}>{openSalon ? "⌃" : "⌄"}</span>
          </div>

          {openSalon && (
            <div className={styles.sub}>
              <div />
              <Link href="/salon/setting" className={styles.subItem}>
                サロン情報
              </Link>
              <div />

              <Link href="/salon/setting/calender" className={styles.subItem}>
                予約カレンダー
              </Link>
            </div>
          )}
        </div>

        {/* お知らせ */}
        <div className={styles.group}>
          <Link href="/salon/notice" className={styles.groupHeader}>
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
