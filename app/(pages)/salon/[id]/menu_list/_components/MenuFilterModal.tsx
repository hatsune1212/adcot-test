"use client";

import MenuFilterContent from "./ MenuFilterContent";
import styles from "./MenuFilterModal.module.css";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  menuItems: string[];
  selectedMenus: string[];
  onChange: (menus: string[]) => void;
};

export default function MenuFilterModal({
  isOpen,
  onClose,
  menuItems,
  selectedMenus,
  onChange,
}: Props) {
  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalSheet}>
        <MenuFilterContent
          menuItems={menuItems}
          selectedMenus={selectedMenus}
          onChange={onChange}
          onClose={onClose}
        />
      </div>
    </div>
  );
}
