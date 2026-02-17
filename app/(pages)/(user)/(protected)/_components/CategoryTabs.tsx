import styles from "./CategoryTabs.module.css";
import { CategoryKey } from "@/shared/categories";

type Props = {
  selected: CategoryKey;
  categories: readonly CategoryKey[];
  onSelect: (value: CategoryKey) => void;
};

export default function CategoryTabs({
  selected,
  categories,
  onSelect,
}: Props) {
  return (
    <section className={styles.categorySection}>
      <div className={styles.categoryTabs}>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`${styles.tab} ${
              selected === category ? styles.tabActive : ""
            }`}
            onClick={() => onSelect(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </section>
  );
}
