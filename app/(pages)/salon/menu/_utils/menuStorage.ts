export type MenuForm = {
  id: string;
  name: string;
  price: string;
  duration: string;
  description: string;
  notice: string;
  tags: string[];
  images: string[];
  isPublic: boolean;
  setMenus: { id: string; salonName: string; menuName: string }[];
};

export const createEmptyMenu = (): MenuForm => ({
  id: "",
  isPublic: true,
  name: "",
  tags: [],
  price: "",
  duration: "",
  description: "",
  images: [],
  notice: "",
  setMenus: [],
});

const KEY = "menus";

const load = (): MenuForm[] => {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(KEY) || "[]");
};

const saveAll = (menus: MenuForm[]) => {
  localStorage.setItem(KEY, JSON.stringify(menus));
};

export const getMenuList = (): MenuForm[] => load();

export const getMenuById = (id: string) => load().find((m) => m.id === id);

export const saveMenu = (menu: MenuForm) => {
  const menus = load();
  const idx = menus.findIndex((m) => m.id === menu.id);

  if (idx >= 0) {
    menus[idx] = menu;
  } else {
    menus.push(menu);
  }

  saveAll(menus);
};

export const deleteMenu = (id: string) => {
  saveAll(load().filter((m) => m.id !== id));
};
