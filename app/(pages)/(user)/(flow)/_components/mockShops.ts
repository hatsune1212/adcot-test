import { CategoryKey } from "@/shared/categories";

export type MockShop = {
  id: number;
  category: CategoryKey[];
  salonName: string;
  postCode: string;
  prefecture: string;
  address: string;
  tel: string;
  nearestStation: string;
  distance: string;
  businessHours: string;
  holiday: string;
  payment: string;
  description: string;
  picture: string[];
  precaution: string;
  equipment: string;
};

const COMMON_DESCRIPTION =
  "サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文サロン紹介本文...";

const COMMON_PRECAUTION =
  "注意事項・注意事項・注意事項・注意事項・注意事項・注意事項・注意事項・注意事項・注意事項・注意事項・注意事項...";

const COMMON_PICTURES = ["サービス画像1", "サービス画像2", "サービス画像3"];

const COMMON_BUSINESS_HOURS = "平日 10:00 〜 20:00 / 土日祝日 10:00 〜 19:00";

const COMMON_PAYMENT = "現金 / PayPay / QuicPay / カード（Master、VISA）";

export const MOCK_SHOPS: MockShop[] = [
  {
    id: 1,
    category: ["ヘア"],
    salonName: "サロン名サロン名サロン名サロン名サロン名サロン名サロン名1",
    postCode: "〒999-9999",
    prefecture: "東京都",
    address: "東京都 渋谷区 道玄坂",
    tel: "0312345678",
    nearestStation: "渋谷駅",
    distance: "徒歩5分",
    businessHours: COMMON_BUSINESS_HOURS,
    holiday: "定休日",
    payment: COMMON_PAYMENT,
    description: COMMON_DESCRIPTION,
    picture: COMMON_PICTURES,
    precaution: COMMON_PRECAUTION,
    equipment: "シャンプー台・Wi-Fi・ドリンクサービス",
  },
  {
    id: 2,
    category: ["ネイル"],
    salonName: "サロン名サロン名サロン名サロン名サロン名サロン名サロン名2",
    postCode: "〒999-9999",
    prefecture: "東京都",
    address: "東京都 新宿区 西新宿",
    tel: "0312345678",
    nearestStation: "新宿駅",
    distance: "徒歩5分",
    businessHours: COMMON_BUSINESS_HOURS,
    holiday: "定休日",
    payment: COMMON_PAYMENT,
    description: COMMON_DESCRIPTION,
    picture: COMMON_PICTURES,
    precaution: COMMON_PRECAUTION,
    equipment: "リクライニングチェア・空気清浄機",
  },
  {
    id: 3,
    category: ["まつ毛"],
    salonName: "サロン名サロン名サロン名サロン名サロン名サロン名サロン名3",
    postCode: "〒999-9999",
    prefecture: "東京都",
    address: "東京都 港区 北青山",
    tel: "0312345678",
    nearestStation: "表参道駅",
    distance: "徒歩5分",
    businessHours: COMMON_BUSINESS_HOURS,
    holiday: "定休日",
    payment: COMMON_PAYMENT,
    description: COMMON_DESCRIPTION,
    picture: COMMON_PICTURES,
    precaution: COMMON_PRECAUTION,
    equipment: "完全個室・メイク直しスペース",
  },
  {
    id: 4,
    category: ["リラク"],
    salonName: "サロン名サロン名サロン名サロン名サロン名サロン名サロン名4",
    postCode: "〒999-9999",
    prefecture: "東京都",
    address: "東京都 豊島区 池袋",
    tel: "0312345678",
    nearestStation: "池袋駅",
    distance: "徒歩5分",
    businessHours: COMMON_BUSINESS_HOURS,
    holiday: "定休日",
    payment: COMMON_PAYMENT,
    description: COMMON_DESCRIPTION,
    picture: COMMON_PICTURES,
    precaution: COMMON_PRECAUTION,
    equipment: "ベッド・シャワー・ロッカー",
  },
  {
    id: 5,
    category: ["エステ"],
    salonName: "サロン名サロン名サロン名サロン名サロン名サロン名サロン名5",
    postCode: "〒999-9999",
    prefecture: "東京都",
    address: "東京都 中央区 銀座",
    tel: "0312345678",
    nearestStation: "銀座駅",
    distance: "徒歩5分",
    businessHours: COMMON_BUSINESS_HOURS,
    holiday: "定休日",
    payment: COMMON_PAYMENT,
    description: COMMON_DESCRIPTION,
    picture: COMMON_PICTURES,
    precaution: COMMON_PRECAUTION,
    equipment: "美容機器・パウダールーム",
  },
];
