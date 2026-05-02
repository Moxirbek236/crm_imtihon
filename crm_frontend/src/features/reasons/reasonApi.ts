import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";

// --- Types ---
export interface Reason {
  id: number;
  name_uz: string;
  name_ru: string;
  name_en: string;
  role: string[];
  branchId: number;
  status: string;
  type: string; // "FREEZ" yoki "DELETE"
  startDate?: string;
  endDate?: string;
  createdAt?: string;
}

export interface CreateReasonRequest {
  name_uz: string;
  name_ru: string;
  name_en: string;
  role: string[];
  branchId: number[];
  startDate?: string;
  endDate?: string;
}
export interface LeaveReasonRequest {
  name_uz: string;
  name_ru: string;
  name_en: string;
  role: string[];
  branchId: number[];
  startDate?: string;
  endDate?: string;
}

export interface UpdateReasonRequest {
  name_uz: string;
  name_ru: string;
  name_en: string;
  role: string[];
}

export const reasonApi = createApi({
  reducerPath: "reasonApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Reason"],

  endpoints: (builder) => ({
    // 🔹 Get all branches of ]reason reason/branches/1
    getAllBranchReasons: builder.query<
      { data: Reason[]; success: boolean | string },
      number
    >({
      query: (reasonId) => ({
        url: `/reason/branches/${reasonId}`,
        method: "GET",
      }),
      providesTags: ["Reason"],
    }),
    // --- GET: FREEZ sabablar (branch bo‘yicha) ---
    getFreezReasonsByBranch: builder.query<{ data: any }, number>({
      query: (branchId) => ({
        url: `/reason/freez/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Reason"],
    }),

    // --- GET: DELETE sabablar (branch bo‘yicha) ---
    getDeleteReasonsByBranch: builder.query<{ data: Reason[] }, number>({
      query: (branchId) => ({
        url: `/reason/delete/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Reason"],
    }),

    // --- POST: FREEZ sabab yaratish ---
    createFreezReason: builder.mutation<
      { success: boolean; message: string },
      CreateReasonRequest
    >({
      query: (body) => ({
        url: `/reason/freez`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Reason"],
    }),
    // leave student reason post
    leaveStudentReason: builder.mutation<
      { success: boolean; message: string },
      LeaveReasonRequest
    >({
      query: (body) => ({
        url: `/reason/leave`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Reason"],
    }),
    // --- POST: DELETE sabab yaratish ---
    createDeleteReason: builder.mutation<
      { success: boolean; message: string },
      CreateReasonRequest
    >({
      query: (body) => ({
        url: `/reason/delete`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Reason"],
    }),

    // --- PUT: id orqali yangilash ---
    updateReason: builder.mutation<
      { success: boolean; message: string },
      { id: number; body: UpdateReasonRequest }
    >({
      query: ({ id, body }) => ({
        url: `/reason/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["Reason"],
    }),

    // --- DELETE: id orqali o‘chirish ---
    deleteReasonById: builder.mutation<
      { success: boolean; message: string },
      number
    >({
      query: (id) => ({
        url: `/reason/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Reason"],
    }),

    getLeaveReasonsByBranch: builder.query<{ data: Reason[] }, number>({
      query: (branchId) => ({
        url: `/reason/leave/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Reason"],
    }),
  }),
});

export const {
  useGetAllBranchReasonsQuery,
  useGetFreezReasonsByBranchQuery,
  useGetDeleteReasonsByBranchQuery,
  useGetLeaveReasonsByBranchQuery,
  useCreateFreezReasonMutation,
  useLeaveStudentReasonMutation,
  useCreateDeleteReasonMutation,
  useUpdateReasonMutation,
  useDeleteReasonByIdMutation,
} = reasonApi;
