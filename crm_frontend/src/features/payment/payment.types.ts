// src/types/payments.ts

export type Payment = {
  id: number;
  paymentDate: string; // ISO date string when payment was made
  createdAt: string; // ISO date string when payment was made
  amount: number;
  paymentType: {
    id: number;
    name: string;
  };
  month: {
    id: number;
    name_uz: string;
    name_ru: string;
    name_en: string;
  };
  student: {
    id: number;
    fullname: string;
    photo: string | null;
  };
  teacher: {
    id: number;
    fullname: string;
    photo: string | null;
  };
  group: {
    id: number;
    name: string;
  };
  admin: {
    id: number;
    name: string;
    photo: string | null;
  };
  description: string | null;
};
// src/features/payment/debtor.types.ts
export type Debtor = {
  id: number;
  fullname: string;
  phone: string;
  photo: string | null;
  studentStatus?: string;
  group: {
    id: number;
    name: string;
  };
  course: {
    id: number;
    name: string;
    price?: string;
    originalPrice?: number;
    finalPrice?: number;
  };
  user?: {
    id: number;
    name: string;
  };
  discount?: {
    id: number;
    value: number;
    type: "PERCENT" | "FIXED";
  };
  totalDebt?: number;
  mustPayment?: number;
  totalPaid?: number;
  monthId?: number;
  year?: number;
  monthMustPay?: number;
  monthPaid?: number;
  monthDebt?: number;
  debt: number;
  periodDebt: number | null;
  description: string | null;
  createdAt: string; // ISO date string
  paymentDate: string | null; // ISO date string or null
  month: {
    id: number;
    name_uz: string;
    name_ru: string;
    name_en: string;
  };
};

export type DebtorsResponse = {
  intervalDebt: number;
  limit: number;
  page: number;
  success: boolean;
  total: number;
  totalPages: number;
  data: Debtor[];
};

export type PaymentsResponse = {
  success: boolean;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  totalIncome: string;
  totalCosts: string;
  netProfit: number;
  data: Payment[];
};

// Payment Method from API
export type PaymentMethodData = {
  id: number;
  branchId: number;
  name: string;
  status: "ACTIVE" | "INACTIVE";
};

export type PaymentMethodsResponse = {
  data: PaymentMethodData[];
};

// Costs/Expenses Types
// types/cost.ts

// Main Cost type matching your API response
export interface Cost {
  id: number;
  recipient: string;
  costDate: string; // ISO string
  amount: string;
  title: string;
  createdAt: string; // ISO string
  description: string;
  user: User;
  paymentCost: PaymentCost;
  month: Month;
  paymentMethod: PaymentMethod;
}

export interface User {
  id: number;
  name: string;
  photo: string | null;
}

export interface PaymentCost {
  id: number;
  name: string;
}

export interface Month {
  id: number;
  nameUz: string;
  nameRu: string;
  nameEn: string;
}

export interface PaymentMethod {
  id: number;
  name: string;
}

// API Response structure
export interface CostsResponse {
  data: Cost[];
  message?: string;
  status?: number;
}

// Filter parameters
export interface CostsFilters {
  branchId: number;
  dateFrom?: string;
  dateTo?: string;
  recipient?: string;
  adminId?: number;
  paymentMethodId?: number;
  paymentCostId?: number;
}

// Table props
export interface ExpensesTableProps {
  branchId: number;
  dateFrom?: string;
  dateTo?: string;
  recipient?: string;
  adminId?: number;
  paymentMethodId?: number;
  paymentCostId?: number;
}
export interface PaymnetsTableProps {
  branchId: number;
  dateFrom?: string;
  dateTo?: string;
  recipient?: string;
  adminId?: number;
  paymentMethodId?: number;
  paymentCost?: number;
}
// Helper function to format date to DD-MM-YYYY
// Example: formatDateToDDMMYYYY(new Date()) => "12-12-2025"
export const formatDateToDDMMYYYY = (date: Date | string): string => {
  const d = typeof date === "string" ? new Date(date) : date;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

// Create Cost Request Type
export type CreateCostRequest = {
  title: string;
  recipient: string;
  monthId: number;
  paymentCostId: number;
  branchId: number;
  paymentMethodId: number;
  costDate: string; // YYYY-MM-DD format (e.g., "2025-12-12")
  amount: number;
  description?: string;
};

export type CreateCostResponse = {
  success: boolean;
  data: Cost;
};

// Payment Cost Category Types
export type PaymentCostCategory = {
  id: number;
  name: string;
  branchId: number;
};

// Payment Cost Category Types

export type PaymentCostCategoriesResponse = {
  data: PaymentCostCategory[];
};

// Example usage:
// const response: PaymentCostCategoriesResponse = ...;
// response.data.map(category => /* ... */);

export type CreatePaymentCostCategoryRequest = {
  name: string;
  branchId: number;
};

export type CreatePaymentCostCategoryResponse = {
  success: boolean;
  data: PaymentCostCategory;
};
export interface StudentPaymentStatsResponse {
  success: boolean;
  totalStudents: number;
  totalMustPayStudents: number;
  totalPaidStudents: number;
  remainingStudents: number;
}

export interface PaymentStatsResponse {
  success: boolean;
  totalMustPay: number;
  totalPaid: number;
  remaining: number;
}
