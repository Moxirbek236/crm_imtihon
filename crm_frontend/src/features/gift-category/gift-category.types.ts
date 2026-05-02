// 🔹 Types
export interface ProductCategory {
  id: number;
  name_uz: string;
  name_ru: string;
  name_en: string;
}

export interface CreateProductCategoryRequest {
  name_uz: string;
  name_ru: string;
  name_en: string;
  branchId?: number;
}

export interface UpdateProductCategoryRequest
  extends Partial<CreateProductCategoryRequest> {}

export interface ProductCategoriesResponse {
  success: boolean;
  data: ProductCategory[];
}

export interface ProductCategoryResponse {
  success: boolean;
  data?: ProductCategory;
  message?: string;
}
