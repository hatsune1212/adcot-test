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

export type SalonInfo = {
  id: string;
  name: string;
  prefecture: string;
  zip: string;
  address: string;
  stations: string;
};

export type SetMenuDetail = {
  id: string;
  salon: SalonInfo;
  menu: {
    id: string;
    name: string;
    price: number;
    duration: string;
    description: string;
    notice: string;
    tags: {
      salon: string[];
      esthetic: string[];
    };
    images: string[];
  };
  period: string;
};

export type SetMenu = {
  id: string;
  salon: {
    name: string;
    prefecture: string;
  };
  menu: {
    name: string;
    price: number;
  };
  period: string;
};

export const DUMMY_SET_MENUS: SetMenuDetail[] = [
  {
    id: "SET-001",
    period: "2025/01/01〜2025/12/31",

    salon: {
      id: "SALON-A",
      name: "サロンA",
      prefecture: "東京都",
      zip: "111-1111",
      address: "東京都渋谷区001-2-3",
      stations: "渋谷駅 徒歩5分 / 表参道駅 徒歩7分",
    },

    menu: {
      id: "MENU-001",
      name: "カット＋カラー",
      price: 4500,
      duration: "90分",
      description: "メニュー説明文メニュー説明文メニュー説明文メニュー説明文",
      notice: "メニュー注意事項メニュー注意事項メニュー注意事項",
      tags: {
        salon: ["カット", "カラー"],
        esthetic: ["ボディトリートメント", "ボディケア・マッサージ"],
      },
      images: [
        "/dummy/menu_01.jpg",
        "/dummy/menu_02.jpg",
        "/dummy/menu_03.jpg",
        "/dummy/menu_04.jpg",
      ],
    },
  },

  ...Array.from({ length: 10 }).map((_, i) => ({
    id: `SET-00${i + 2}`,
    period: "2025/01/01〜2025/12/31",
    salon: {
      id: `SALON-${i}`,
      name: `サロン${String.fromCharCode(66 + i)}`,
      prefecture: "東京都",
      zip: "111-1111",
      address: "東京都00区00町1-2-3",
      stations: "〇〇駅 徒歩5分",
    },
    menu: {
      id: `MENU-${i}`,
      name: `カット＋カラー${i + 2}`,
      price: 4000 + i * 300,
      duration: "90分",
      description: "説明文",
      notice: "注意事項",
      tags: {
        salon: ["カット"],
        esthetic: [],
      },
      images: ["/dummy/menu.jpg"],
    },
  })),
];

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
