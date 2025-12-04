import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.row}>
          <Link href="/terms" className={styles.link}>会員規約</Link>
          <Link href="/privacy" className={styles.link}>プライバシーポリシー</Link>
          <Link href="/usage" className={styles.link}>利用規約</Link>
        </div>
        <div className={styles.row}>
          <Link href="/guide" className={styles.link}>ご利用ガイド</Link>
          <Link href="/help" className={styles.link}>ヘルプ</Link>
        </div>
        <div className={styles.row}>
          <div className={styles.imagePlaceholder}>画像</div>
          <span className={styles.copyright}>adcot ~ XXXXXXXXXX</span>
        </div>
      </div>
    </footer>
  );
}
