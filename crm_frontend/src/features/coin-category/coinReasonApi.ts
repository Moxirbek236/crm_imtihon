import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import type { JSX } from "react/jsx-runtime";

// --- Interfaces ---
export interface CoinReason {
  id: number;
  reason_uz: string;
  reason_ru: string;
  reason_en: string;
  max_coin: number;
  role: "ADMIN" | "CREATOR" | "TEACHER";
  type: "plus" | "minus";
  branchId: number;
  updatedAt: string;
  createdAt: string;
}

export interface CoinReasonResponse {
  success: boolean;
  data: CoinReason;
}

export interface CoinReasonsResponse {
  map(arg0: (r: any) => JSX.Element): import("react").ReactNode;
  success: boolean;
  data: CoinReason[];
}

export interface CreateCoinReasonRequest {
  reason_uz: string;
  reason_ru: string;
  reason_en: string;
  max_coin: number;
  role: string[];
  branchId: number[];
}

export interface UpdateCoinReasonRequest {
  reason_uz: string;
  reason_ru: string;
  reason_en: string;
  max_coin: number;
  role: string[];
}

// --- API Definition ---
export const coinReasonApi = createApi({
  reducerPath: "coinReasonApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["CoinReason"],
  keepUnusedDataFor: 600, // 10 daqiqa cache (coin reasons kam o'zgaradi)

  endpoints: (builder) => ({
    // Get all branches of a reason
    getCoinReasonsByBranch: builder.query<CoinReasonsResponse, number>({
      query: (reasonId) => ({
        url: `/coin-category/branches/${reasonId}`,
        method: "GET",
      }),
      providesTags: ["CoinReason"],
    }),

    // ✅ GET all PLUS reasons
    getPlusReasons: builder.query<CoinReasonsResponse, number>({
      query: (branchId) => ({
        url: `/coin-category/plus/all/${branchId}`,
        method: "GET",
      }),
      providesTags: ["CoinReason"],
    }),

    // ✅ GET all MINUS reasons
    getMinusReasons: builder.query<CoinReasonsResponse, number>({
      query: (branchId) => ({
        url: `/coin-category/minus/all/${branchId}`,
        method: "GET",
      }),
      providesTags: ["CoinReason"],
    }),

    // ✅ GET single reason by ID
    getCoinReasonById: builder.query<CoinReasonResponse, number>({
      query: (id) => ({
        url: `/coin-category/${id}`,
        method: "GET",
      }),
      providesTags: (_result, __error, id) =>
        _result ? [{ type: "CoinReason", id }] : ["CoinReason"],
    }),

    // ✅ CREATE PLUS reason
    createPlusReason: builder.mutation<
      CoinReasonResponse,
      CreateCoinReasonRequest
    >({
      query: (body) => ({
        url: `/coin-category/plus`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["CoinReason"],
    }),

    // ✅ CREATE MINUS reason
    createMinusReason: builder.mutation<
      CoinReasonResponse,
      CreateCoinReasonRequest
    >({
      query: (body) => ({
        url: `/coin-category/minus`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["CoinReason"],
    }),

    // ✅ UPDATE reason
    updateCoinReason: builder.mutation<
      CoinReasonResponse,
      { id: number; body: UpdateCoinReasonRequest }
    >({
      query: ({ id, body }) => ({
        url: `/coin-category/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "CoinReason", id },
        "CoinReason",
      ],
    }),

    // ✅ DELETE reason
    deleteCoinReason: builder.mutation<{ success: boolean }, { id: number; branchId: number }>({
      query: ({ id, branchId }) => ({
        url: `/coin-category/${id}?branchId=${branchId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "CoinReason", id },
        "CoinReason",
      ],
    }),

    // coin-category/before-payment/all/1 GET
    getRolePermissionsBeforePayment: builder.query<any, number>({
      query: (branchId) => ({
        url: `/coin-category/before-payment/all/${branchId}`,
        method: "GET",
      }),
      providesTags: ["CoinReason"],
      transformResponse: (response: any) => ({
        success: response.success,
        data: response.data ?? [],
      }),
    }),

    createCoinCategoryBeforePayment: builder.mutation<
      any,
      {
        reason_uz: string;
        reason_ru: string;
        reason_en: string;
        max_coin: number;
        role: string[];
        branchId: number[];
      }
    >({
      query: (body) => ({
        url: `/coin-category/before-payment`,
        method: "POST",
        data: body, // ❗ Bu yerda to'g'ridan-to'g'ri yuboramiz
      }),
      invalidatesTags: ["CoinReason"],
    }),
  }),
});

// --- Hooks export ---
export const {
  useGetCoinReasonsByBranchQuery,
  useGetPlusReasonsQuery,
  useGetMinusReasonsQuery,
  useGetCoinReasonByIdQuery,
  useCreatePlusReasonMutation,
  useCreateMinusReasonMutation,
  useUpdateCoinReasonMutation,
  useDeleteCoinReasonMutation,
  useGetRolePermissionsBeforePaymentQuery,
  useCreateCoinCategoryBeforePaymentMutation,
} = coinReasonApi;
