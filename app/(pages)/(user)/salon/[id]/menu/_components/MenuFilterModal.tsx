"use client";

import MenuFilterContent from "./ MenuFilterContent";
import styles from "./MenuFilterModal.module.css";
import type { Category, Tag } from "../page";

type FilterCondition = {
  categories: Category[];
  tags: Tag[];
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onApply: (condition: FilterCondition) => void;
  setMenus: Record<Category, readonly Tag[]>;
  mainSelectedMenus: Tag[];
  setSelectedMenus: Record<Category, Tag[]>;
  onChangeMain: (menus: Tag[]) => void;
  onChangeSet: (menus: Record<Category, Tag[]>) => void;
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
