import styles from "./CategoryTabs.module.css";

type Props = {
  selected: string;
  categories: string[];
  onSelect: (value: string) => void;
};

export default function CategoryTabs({ selected, categories, onSelect }: Props) {
  return (
    <section className={styles.categorySection}>
      <div className={styles.categoryTabs}>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`${styles.tab} ${selected === category ? styles.tabActive : ""}`}
            onClick={() => onSelect(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </section>
  );
}


