export interface CoinCategory {
  id: number;
  reason_uz: string;
  reason_ru: string;
  reason_en: string;
  max_coin: number;
  role: string;
  type: "ADD" | "REMOVE";
  branchId: number;
  createdAt: string;
  updatedAt: string;
}

export interface CoinCategoriesResponse {
  success: boolean;
  data: CoinCategory[];
}

export interface CoinCategoryResponse {
  success: boolean;
  data: CoinCategory;
}

export interface CreateCoinCategoryRequest {
  reason_uz: string;
  reason_ru: string;
  reason_en: string;
  max_coin: number;
  role: string;
  type: "ADD" | "REMOVE";
  branchId: number;
}

export interface UpdateCoinCategoryRequest {
  reason_uz?: string;
  reason_ru?: string;
  reason_en?: string;
  max_coin?: number;
  role?: string;
  type?: "ADD" | "REMOVE";
}
