import { create } from "zustand";

type SalonType = "ヘア" | "ネイル" | "まつ毛" | "リラク" | "エステ";
type Status = "有効" | "停止";

export type Salon = {
  id: string;
  types: SalonType[];
  name: string;
  status: Status;
  email: string;
  phone: string;
  adminMemo: string;
};

type State = {
  salons: Salon[];
  addSalon: (salon: Salon) => void;
  updateSalon: (salon: Salon) => void;
  deleteSalon: (id: string) => void;
  getSalon: (id: string) => Salon | undefined;
  getMySalon: () => Salon | undefined;
  updateMySalon: (salon: Partial<Salon>) => void;
};

const generateSalonId = (salons: Salon[]) => {
  const max = salons
    .map((s) => Number(s.id.replace("S", "")))
    .reduce((a, b) => Math.max(a, b), 0);

  return `S${String(max + 1).padStart(7, "0")}`;
};

export const useSalonStore = create<State>()((set, get) => ({
  salons: [
    {
      id: "S0000001",
      name: "サロン東京",
      types: ["ヘア", "ネイル"],
      status: "有効",
      email: "tokyo@salon.co.jp",
      phone: "09012345678",
      adminMemo: "",
    },
    {
      id: "S0000002",
      name: "サロン大阪",
      types: ["ヘア"],
      status: "有効",
      email: "osaka@salon.co.jp",
      phone: "09012345678",
      adminMemo: "",
    },
    {
      id: "S0000003",
      name: "サロン名古屋",
      types: ["ネイル"],
      status: "停止",
      email: "nagoya@salon.co.jp",
      phone: "09012345678",
      adminMemo: "",
    },
    {
      id: "S0000004",
      name: "サロン福岡",
      types: ["リラク", "エステ"],
      status: "有効",
      email: "fukuoka@salon.co.jp",
      phone: "09012345678",
      adminMemo: "",
    },
  ],

  addSalon: (salon) =>
    set({
      salons: [
        ...get().salons,
        {
          ...salon,
          id: generateSalonId(get().salons),
        },
      ],
    }),

  getSalon: (id) => get().salons.find((s) => s.id === id),

  updateSalon: (salon) =>
    set({
      salons: get().salons.map((s) => (s.id === salon.id ? salon : s)),
    }),

  deleteSalon: (id) =>
    set({
      salons: get().salons.filter((s) => s.id !== id),
    }),

  getMySalon: () => {
    const mySalonId = "S0000001";
    return get().salons.find((s) => s.id === mySalonId);
  },

  updateMySalon: (salon) => {
    const mySalonId = "S0000001";
    set({
      salons: get().salons.map((s) =>
        s.id === mySalonId ? { ...s, ...salon } : s,
      ),
    });
  },
}));
