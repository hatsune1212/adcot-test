import Link from "next/link";
import styles from "./Header.module.css";
import { getUserName } from "../../../../utils/LocalStorage";

export default function Header() {
  const userName = getUserName() ?? "ゲスト";

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <Link href="/salon" className={styles.photo}>
            <div className={styles.photoPlaceholder}>画像</div>
          </Link>
          <Link href="/salon" className={styles.brand}>
            admire come true
          </Link>
        </div>
        <nav className="text-m-medium">
          <span>{userName}様</span>
        </nav>
      </div>
    </header>
  );
}