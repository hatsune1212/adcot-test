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
          <Link href="/reservation_list" className={styles.groupHeader}>
            <div className={styles.groupLeft}>
              <div className="icon-square" />
              <div />
              <span className={styles.groupTitle}>予約</span>
            </div>
          </Link>
        </div>

        {/* メニュー */}
        <div className={styles.group}>
          <Link href="/menu_list" className={styles.groupHeader}>
            <div className={styles.groupLeft}>
              <div className="icon-square" />
              <div />
              <span className={styles.groupTitle}>メニュー</span>
            </div>
          </Link>
        </div>

        {/* サロン設定（アコーディオン） */}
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
              <Link
                href="/salon_setting/basic_setting"
                className={styles.subItem}
              >
                基本設定
              </Link>
              <div />

              <Link
                href="/salon_setting/calender_setting"
                className={styles.subItem}
              >
                予約カレンダー設定
              </Link>
            </div>
          )}
        </div>

        {/* お知らせ */}
        <div className={styles.group}>
          <Link href="/notice_list" className={styles.groupHeader}>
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
