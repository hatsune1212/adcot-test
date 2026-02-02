import Link from "next/link";
import styles from "./BottomNav.module.css";

const bottomNavItems = [
  { key: "search", label: "サロン検索", href: "/salon" },
  { key: "favorites", label: "お気に入り", href: "/favorites" },
  { key: "reservations", label: "予約履歴", href: "/reservations" },
  { key: "mypage", label: "マイページ", href: "/mypage" },
];

type Props = {
  activeKey: (typeof bottomNavItems)[number]["key"];
};

export default function BottomNav({ activeKey }: Props) {
  return (
    <nav className={styles.bottomNav}>
      {bottomNavItems.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={`${styles.navItem} ${
            item.key === activeKey ? styles.navItemActive : ""
          }`}
        >
          <span className={styles.navIcon} aria-hidden="true" />
          <span className={styles.navLabel}>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
