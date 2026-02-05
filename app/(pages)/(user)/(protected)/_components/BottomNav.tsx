"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./BottomNav.module.css";

type BottomNavItem = {
  key: "search" | "favorites" | "reservations" | "mypage";
  label: string;
  href: string;
};

const bottomNavItems: BottomNavItem[] = [
  { key: "search", label: "メニュー検索", href: "/salon" },
  { key: "favorites", label: "お気に入り", href: "/favorite/menu" },
  { key: "reservations", label: "予約履歴", href: "/salon/1/reserveHistory" },
  { key: "mypage", label: "マイページ", href: "/accountAdmin" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className={styles.bottomNav}>
      {bottomNavItems.map((item) => {
        const isActive =
          item.key === "search"
            ? pathname === "/salon"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.key}
            href={item.href}
            className={`${styles.navItem} ${
              isActive ? styles.navItemActive : ""
            }`}
          >
            <span className={styles.navIcon} aria-hidden="true" />
            <span className={styles.navLabel}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
