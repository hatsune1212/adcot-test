import Link from "next/link";
import styles from "./Header.module.css";
import { getUserName } from "../../../utils/LocalStorage";
import { useEffect, useState } from "react";

export default function Header() {
  const [userName, setUserName] = useState("");

  useEffect(() => {
    setUserName(getUserName() ?? "");
  });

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
        <nav className="text-m">
          <span>{userName}様</span>
        </nav>
      </div>
    </header>
  );
}
