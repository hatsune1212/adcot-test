import { CategoryKey } from "@/shared/categories";

export type MockMenu = {
  id: number;
  shopId: number;
  category: CategoryKey;
  subCategory: string[];
  salonName: string;
  title: string;
  description: string;
  precaution: string;
  picture: string[];
  price: number;
  time: number;
  setMenu?: MockSetMenu;
};

export type MockSetMenu = {
  id: number;
  shopId: number;
  category: CategoryKey;
  subCategory: string[];
  salonName: string;
  title: string;
  description: string;
  precaution: string;
  picture: string[];
  price: number;
  time: number;
};

const COMMON_DESCRIPTION =
  "サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文・サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文…";

const COMMON_PRECAUTION =
  "メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項...";

const COMMON_SET_PICTURES = ["サービス画像1", "サービス画像2", "サービス画像3"];

const COMMON_SET_DESCRIPTION =
  "サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文・サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文サービス説明・アピール文…";

const COMMON_SET_PRECAUTION =
  "メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項・メニューの注意事項...";

const COMMON_PICTURES = ["サービス画像1", "サービス画像2", "サービス画像3"];
export const MOCK_MENUS: MockMenu[] = [
  {
    id: 1,
    shopId: 1,
    category: "ヘア",
    subCategory: ["カット", "トリートメント"],
    salonName: "サロン名サロン名サロン名サロン名1",
    title: "骨格・髪質を徹底分析した似合わせデザインカット",
    description: COMMON_DESCRIPTION,
    precaution: COMMON_PRECAUTION,
    picture: COMMON_PICTURES,
    price: 4500,
    time: 60,
    setMenu: {
      id: 11,
      shopId: 1,
      category: "ヘア",
      subCategory: ["カット", "トリートメント"],
      salonName: "サロン名サロン名サロン名サロン名1",
      title: "骨格・髪質を徹底分析した似合わせデザインカット",
      description: COMMON_DESCRIPTION,
      precaution: COMMON_PRECAUTION,
      picture: COMMON_PICTURES,
      price: 4500,
      time: 60,
    },
  },
  {
    id: 2,
    shopId: 1,
    category: "ヘア",
    subCategory: ["カラー", "トリートメント"],
    salonName: "サロン名サロン名サロン名サロン名1",
    title: "透明感とツヤを引き出すプレミアムフルカラー",
    description: COMMON_DESCRIPTION,
    precaution: COMMON_PRECAUTION,
    picture: COMMON_PICTURES,
    price: 4500,
    time: 90,
    setMenu: {
      id: 12,
      shopId: 1,
      category: "ヘア",
      subCategory: ["カラー", "トリートメント"],
      salonName: "サロン名サロン名サロン名サロン名1",
      title: "透明感とツヤを引き出すプレミアムフルカラー",
      description: COMMON_DESCRIPTION,
      precaution: COMMON_PRECAUTION,
      picture: COMMON_PICTURES,
      price: 4500,
      time: 60,
    },
  },

  {
    id: 3,
    shopId: 2,
    category: "ネイル",
    subCategory: ["ワンカラー", "フットネイル"],
    salonName: "サロン名サロン名サロン名サロン名2",
    title: "大人可愛い上品ワンカラーネイル",
    description: COMMON_DESCRIPTION,
    precaution: COMMON_PRECAUTION,
    picture: COMMON_PICTURES,
    price: 4500,
    time: 60,
    setMenu: {
      id: 13,
      shopId: 2,
      category: "ネイル",
      subCategory: ["ワンカラー", "フットネイル"],
      salonName: "サロン名サロン名サロン名サロン名2",
      title: "大人可愛い上品ワンカラーネイル",
      description: COMMON_DESCRIPTION,
      precaution: COMMON_PRECAUTION,
      picture: COMMON_PICTURES,
      price: 4500,
      time: 60,
    },
  },
  {
    id: 4,
    shopId: 2,
    category: "ネイル",
    subCategory: ["フレンチ", "アートネイル"],
    salonName: "サロン名サロン名サロン名サロン名2",
    title: "指先を美しく魅せる王道フレンチネイル",
    description: COMMON_DESCRIPTION,
    precaution: COMMON_PRECAUTION,
    picture: COMMON_PICTURES,
    price: 4500,
    time: 90,
    setMenu: {
      id: 14,
      shopId: 2,
      category: "ネイル",
      subCategory: ["フレンチ", "アートネイル"],
      salonName: "サロン名サロン名サロン名サロン名2",
      title: "指先を美しく魅せる王道フレンチネイル",
      description: COMMON_DESCRIPTION,
      precaution: COMMON_PRECAUTION,
      picture: COMMON_PICTURES,
      price: 4500,
      time: 60,
    },
  },

  {
    id: 5,
    shopId: 3,
    category: "まつ毛",
    subCategory: ["ナチュラル", "アイブロウ"],
    salonName: "サロン名サロン名サロン名サロン名3",
    title: "自然なのに印象的なナチュラルラッシュデザイン",
    description: COMMON_DESCRIPTION,
    precaution: COMMON_PRECAUTION,
    picture: COMMON_PICTURES,
    price: 4500,
    time: 60,
    setMenu: {
      id: 15,
      shopId: 3,
      category: "まつ毛",
      subCategory: ["ナチュラル", "アイブロウ"],
      salonName: "サロン名サロン名サロン名サロン名3",
      title: "自然なのに印象的なナチュラルラッシュデザイン",
      description: COMMON_DESCRIPTION,
      precaution: COMMON_PRECAUTION,
      picture: COMMON_PICTURES,
      price: 4500,
      time: 60,
    },
  },
  {
    id: 6,
    shopId: 3,
    category: "まつ毛",
    subCategory: ["つけ放題", "こだわり素材"],
    salonName: "サロン名サロン名サロン名サロン名3",
    title: "目元を華やかに演出するまつ毛エクステつけ放題",
    description: COMMON_DESCRIPTION,
    precaution: COMMON_PRECAUTION,
    picture: COMMON_PICTURES,
    price: 4500,
    time: 120,
    setMenu: {
      id: 16,
      shopId: 3,
      category: "まつ毛",
      subCategory: ["つけ放題", "こだわり素材"],
      salonName: "サロン名サロン名サロン名サロン名3",
      title: "目元を華やかに演出するまつ毛エクステつけ放題",
      description: COMMON_DESCRIPTION,
      precaution: COMMON_PRECAUTION,
      picture: COMMON_PICTURES,
      price: 4500,
      time: 60,
    },
  },

  {
    id: 7,
    shopId: 4,
    category: "リラク",
    subCategory: ["ボディケア・マッサージ", "ストレッチ"],
    salonName: "サロン名サロン名サロン名サロン名4",
    title: "全身の疲れを解きほぐす極上ボディケアコース",
    description: COMMON_DESCRIPTION,
    precaution: COMMON_PRECAUTION,
    picture: COMMON_PICTURES,
    price: 4500,
    time: 60,
    setMenu: {
      id: 17,
      shopId: 4,
      category: "リラク",
      subCategory: ["ボディケア・マッサージ", "ストレッチ"],
      salonName: "サロン名サロン名サロン名サロン名4",
      title: "全身の疲れを解きほぐす極上ボディケアコース",
      description: COMMON_DESCRIPTION,
      precaution: COMMON_PRECAUTION,
      picture: COMMON_PICTURES,
      price: 4500,
      time: 60,
    },
  },
  {
    id: 8,
    shopId: 4,
    category: "リラク",
    subCategory: ["足裏・リフレ", "ヘッドスパ"],
    salonName: "サロン名サロン名サロン名サロン名4",
    title: "足元から整えるリフレッシュリラクゼーション",
    description: COMMON_DESCRIPTION,
    precaution: COMMON_PRECAUTION,
    picture: COMMON_PICTURES,
    price: 4500,
    time: 90,
    setMenu: {
      id: 18,
      shopId: 4,
      category: "リラク",
      subCategory: ["足裏・リフレ", "ヘッドスパ"],
      salonName: "サロン名サロン名サロン名サロン名4",
      title: "足元から整えるリフレッシュリラクゼーション",
      description: COMMON_DESCRIPTION,
      precaution: COMMON_PRECAUTION,
      picture: COMMON_PICTURES,
      price: 4500,
      time: 60,
    },
  },

  {
    id: 9,
    shopId: 5,
    category: "エステ",
    subCategory: ["フェイシャル", "シェーピング"],
    salonName: "サロン名サロン名サロン名サロン名5",
    title: "肌本来の美しさを引き出す本格フェイシャルケア",
    description: COMMON_DESCRIPTION,
    precaution: COMMON_PRECAUTION,
    picture: COMMON_PICTURES,
    price: 4500,
    time: 60,
    setMenu: {
      id: 19,
      shopId: 5,
      category: "エステ",
      subCategory: ["フェイシャル", "シェーピング"],
      salonName: "サロン名サロン名サロン名サロン名5",
      title: "肌本来の美しさを引き出す本格フェイシャルケア",
      description: COMMON_DESCRIPTION,
      precaution: COMMON_PRECAUTION,
      picture: COMMON_PICTURES,
      price: 4500,
      time: 60,
    },
  },
  {
    id: 10,
    shopId: 5,
    category: "エステ",
    subCategory: ["痩身", "ブライダル"],
    salonName: "サロン名サロン名サロン名サロン名5",
    title: "理想のボディラインを目指す集中痩身トリートメント",
    description: COMMON_DESCRIPTION,
    precaution: COMMON_PRECAUTION,
    picture: COMMON_PICTURES,
    price: 4500,
    time: 90,
    setMenu: {
      id: 20,
      shopId: 5,
      category: "エステ",
      subCategory: ["痩身", "ブライダル"],
      salonName: "サロン名サロン名サロン名サロン名5",
      title: "理想のボディラインを目指す集中痩身トリートメント",
      description: COMMON_DESCRIPTION,
      precaution: COMMON_PRECAUTION,
      picture: COMMON_PICTURES,
      price: 4500,
      time: 60,
    },
  },
];
