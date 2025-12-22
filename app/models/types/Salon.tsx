import { Menu } from "../enums/Menu";

export type Salon = {
  name: string;
  address: string;
  menu: Salon.Service[];
  prefectrue: Prefecture;
};

export namespace Salon {
  export type Service = {
    name: string;
    menu: Menu[];
    duration: Number;
  };

  const getMockSalonList = (): Salon[] => [
    {
      name: "サンプルヘアサロン1",
      address: "東京都渋谷区...",
      menu: [
        {
          name: "カット & カラー",
          menu: [Menu.CUT, Menu.COLOR],
          duration: 120,
        },
      ],
      prefectrue: Prefecture.TOKYO,
    },
  ];
}

enum Prefecture {
  HOKKAIDO = 1,
  TOKYO = 13,
}
