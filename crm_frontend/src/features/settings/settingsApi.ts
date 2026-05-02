import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";

export interface CreateSettingsRequest {
  title: string;
  brandName: string;
  description: string;
  plusCoin: number;
  minusCoin: number;
  attendanceCoin: number;
  branchId: number;
}

export const settingsApi = createApi({
  reducerPath: "settingsApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Settings"],
  endpoints: (builder) => ({
    getSettings: builder.query<any, number>({
      query: (branchId) => ({
        url: `/settings/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Settings"],
    }),
    // 🔹 Update Settings (PATCH /settings/:id)

    updateSettings: builder.mutation<
      { success: boolean; message: string },
      {
        id: number;
        body: {
          title?: string;
          brandName?: string;
          description?: string;
          plusCoin?: number;
          minusCoin?: number;
          attendanceCoin?: number;
          attendanceCoinCategoyId?: number;
          hasPayment?: boolean;
        };
      }
    >({
      query: ({ id, body }) => ({
        url: `/settings/${id}`,
        method: "PATCH",
        data: body,
      }),
      invalidatesTags: ["Settings"],
    }),
  }),
});

export const { useGetSettingsQuery, useUpdateSettingsMutation } = settingsApi;
