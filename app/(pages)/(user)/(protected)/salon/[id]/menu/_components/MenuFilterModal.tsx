"use client";

import { CategoryKey } from "@/shared/categories";
import MenuFilterContent from "./ MenuFilterContent";
import styles from "./MenuFilterModal.module.css";

type FilterCondition = {
  categories: CategoryKey[];
  tags: string[];
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onApply: (condition: FilterCondition) => void;
  setMenus: Record<CategoryKey, readonly string[]>;
  mainSelectedMenus: string[];
  setSelectedMenus: Record<CategoryKey, string[]>;
  onChangeMain: (menus: string[]) => void;
  onChangeSet: (menus: Record<CategoryKey, string[]>) => void;
};

export default function MenuFilterModal({
  isOpen,
  onClose,
  onApply,
  setMenus,
  mainSelectedMenus,
  setSelectedMenus,
  onChangeMain,
  onChangeSet,
}: Props) {
  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalSheet}>
        <MenuFilterContent
          setMenus={setMenus}
          mainSelectedMenus={mainSelectedMenus}
          setSelectedMenus={setSelectedMenus}
          onChangeMain={onChangeMain}
          onChangeSet={onChangeSet}
          onApply={onApply}
          onClose={onClose}
        />
      </div>
    </div>
  );
}
