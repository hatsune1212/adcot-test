"use client";
import { CategoryKey } from "@/shared/categories";
import { useState } from "react";

type FilterCondition = {
  categories: CategoryKey[];
  tags: string[];
};

type Props = {
  setMenus: Record<CategoryKey, readonly string[]>;
  mainSelectedMenus: string[];
  setSelectedMenus: Record<CategoryKey, string[]>;
  onChangeMain: (menus: string[]) => void;
  onChangeSet: (menus: Record<CategoryKey, string[]>) => void;
  onApply: (condition: FilterCondition) => void;
  onClose: () => void;
};

export default function MenuFilterContent({
  setMenus,
  mainSelectedMenus,
  setSelectedMenus,
  onChangeMain,
  onChangeSet,
  onApply,
  onClose,
}: Props) {
  const categories = Object.keys(setMenus) as CategoryKey[];

  const [activeCategory, setActiveCategory] = useState<CategoryKey>(
    categories[0],
  );

  const mainMenus = setMenus["ヘア"] ?? [];
  const setMenusInCategory = setMenus[activeCategory] ?? [];

  const toggleMainMenu = (menu: string) => {
    if (mainSelectedMenus.includes(menu)) {
      onChangeMain(mainSelectedMenus.filter((m) => m !== menu));
    } else {
      onChangeMain([...mainSelectedMenus, menu]);
    }
  };

  const toggleSetMenu = (menu: string) => {
    const current = setSelectedMenus[activeCategory] ?? [];

    onChangeSet({
      ...setSelectedMenus,
      [activeCategory]: current.includes(menu)
        ? current.filter((m) => m !== menu)
        : [...current, menu],
    });
  };

  const clearMainMenus = () => {
    onChangeMain([]);
  };

  const clearSetMenus = () => {
    onChangeSet({
      ...setSelectedMenus,
      [activeCategory]: [],
    });
  };

  return (
    <div className="page-content">
      <div className="field">
        <div className="text-m-bold">メニューで絞り込む</div>
        <div className="text-s-medium">
          サービス数：{mainSelectedMenus.length || 99}/99
        </div>
      </div>
      <div className="field">
        <div className="text-m-bold">メインサービス</div>

        <div className="select-grid">
          {mainMenus.map((menu) => {
            const isSelected = mainSelectedMenus.includes(menu);
            return (
              <button
                key={menu}
                type="button"
                className={isSelected ? "button-primary" : "button-secondary"}
                onClick={() => toggleMainMenu(menu)}
              >
                {menu}
              </button>
            );
          })}
        </div>

        <button className="button-secondary w-full" onClick={clearMainMenus}>
          クリア
        </button>
      </div>
      <div className="section-divider--normal" />
      <div className="field">
        <div className="text-m-bold">セットサービス</div>

        <div className="page-tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              data-active={activeCategory === cat || undefined}
              disabled={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="select-grid">
          {setMenusInCategory.map((menu) => {
            const isSelected = setSelectedMenus[activeCategory]?.includes(menu);

            return (
              <button
                key={menu}
                type="button"
                className={isSelected ? "button-primary" : "button-secondary"}
                onClick={() => toggleSetMenu(menu)}
              >
                {menu}
              </button>
            );
          })}
        </div>

        <button className="button-secondary w-full" onClick={clearSetMenus}>
          クリア
        </button>
      </div>

      <div className="section-divider--normal" />

      <button
        className="button-primary w-full"
        onClick={() => {
          onApply({
            categories,
            tags: [
              ...mainSelectedMenus,
              ...Object.values(setSelectedMenus).flat(),
            ],
          });
        }}
      >
        結果を見る
      </button>
    </div>
  );
}
