import type { CategoryKey } from "@/shared/categories";

export type SalonStatus = "有効" | "停止";

export type SalonListItem = {
    id: number;
    displayId: string; 
    shopId: string;         
    types: CategoryKey[];       
    name: string;
    status: SalonStatus;        // Shop.available を日本語にマッピング
  };

export type SalonSearchParams = {
    id?: string;                // サロンID（displayId 部分一致など）
    name?: string;
    shopId?: string;
    types?: CategoryKey[];      
    status?: "すべて" | SalonStatus;
    page?: number;
  };

export type SalonDetail = {
  id: number;
  displayId: string;
  shopId: string;
  types: CategoryKey[];
  name: string;
  status: SalonStatus;
  email: string;
  tel: string;
  adminMemo: string | null;
};

export type SalonCreateParams = {
  name: string;
  email: string;
  tel: string;
  types: CategoryKey[];
  status: SalonStatus;
  adminMemo?: string | null;
  password?: string;
};

export type SalonUpdateParams = SalonCreateParams;

export type SalonsResult = {
  list: SalonListItem[];
  total: number;
  totalPages: number;
};