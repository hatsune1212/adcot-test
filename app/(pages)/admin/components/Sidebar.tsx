"use client";

import { useState } from "react";
import styles from "./Sidebar.module.css";
import Link from "next/link";


export default function Sidebar() {
  const [openSalon, setOpenSalon] = useState(true);

  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav}>
        <div className={styles.group}>
          <Link href="/admin/reservation_list" className={styles.groupHeader}>
            <div className={styles.groupLeft}>
              <div className="icon-square" />
              <span className={styles.groupTitle}>予約</span>
            </div>
            <span className={styles.chevron}>⌄</span>
          </Link>
        </div>

        <div className={styles.group}>
          <div className={styles.groupHeader}>
            <div className={styles.groupLeft}>
              <div className="icon-square" />
              <span className={styles.groupTitle}>メニュー</span>
            </div>
            <span className={styles.chevron}>⌄</span>
          </div>
        </div>

        <div className={styles.group}>
          <div
            className={styles.groupHeader}
            onClick={() => setOpenSalon(!openSalon)}
          >
            <div className={styles.groupLeft}>
              <div className="icon-square" />
              <span className={styles.groupTitle}>サロン設定</span>
            </div>
            <span className={styles.chevron}>{openSalon ? "⌃" : "⌄"}</span>
          </div>

          {openSalon && (
            <div className={styles.sub}>
              <div className={styles.subItem}>基本設定</div>
              <div className={styles.subItem}>予約カレンダー設定</div>
            </div>
          )}
        </div>
      </nav>
    </aside>
  );
}
