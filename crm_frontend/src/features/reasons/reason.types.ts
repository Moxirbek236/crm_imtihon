// 🔹 Types
export interface Reason {
  id: number;
  name_uz: string;
  name_ru: string;
  name_en: string;
  role: string;
  branchId: number;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}

// Original create request
export interface CreateReasonRequest {
  name_uz: string;
  name_ru: string;
  name_en: string;
  role: string[]; // POST expects array
  branchId: number[]; // POST expects array
}

// Update request — optional fields, lekin role/branchId ham string/number bo'lishi mumkin
export type UpdateReasonRequest = {
  name_uz?: string;
  name_ru?: string;
  name_en?: string;
  // PUT accepts single role (string) per docs, but to be flexible allow both
  role?: string | string[];
  // PUT accepts single branchId (number), allow both for flexibility
  branchId?: number | number[];
};


export interface ReasonsResponse {
  success: boolean;
  data: Reason[];
}

export interface ReasonResponse {
  success: boolean;
  message?: string;
  data?: Reason;
}
