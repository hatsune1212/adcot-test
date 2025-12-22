type Props = {
  menuItems: string[];
  selectedMenus: string[];
  onChange: (menus: string[]) => void;
  onClose: () => void;
};

export default function MenuFilterContent({
  menuItems,
  selectedMenus,
  onChange,
  onClose,
}: Props) {
  const toggleMenu = (menu: string) => {
    if (selectedMenus.includes(menu)) {
      onChange(selectedMenus.filter((m) => m !== menu));
    } else {
      onChange([...selectedMenus, menu]);
    }
  };

  return (
    <>
      <h2 className="text-m-bold">メニューで絞り込む</h2>

      <div className="select-grid">
        {menuItems.map((menu) => {
          const isSelected = selectedMenus.includes(menu);
          return (
            <button
              key={menu}
              type="button"
              className={
                isSelected ? "filter-chip filter-chip--active" : "filter-chip"
              }
              onClick={() => toggleMenu(menu)}
            >
              {menu}
            </button>
          );
        })}
      </div>

      <div className="modal-footer">
        <button
          className="button-secondary w-full"
          onClick={() => onChange([])}
        >
          クリア
        </button>

        <button className="button-primary w-full" onClick={onClose}>
          結果を見る
        </button>
      </div>
    </>
  );
}
