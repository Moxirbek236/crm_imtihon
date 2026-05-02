import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";

// Unified User Type (normalize)
export interface UserProfile {
  id: number;
  name?: string;
  fullname: string; // teacher/fullname + admin/name normalize
  email: string;
  phone: string;
  photo: string | null;
  role: string; // STATIC_ROLES dan biri
  status: "CENTER" | "PRIVATE"; // login type
  branchId?: number | null; // teacher
  branches?: any[]; // admin -> UserBranch[]
  birthDay?: string;
  remainingDays?: number; // Obuna qolgan kunlari
  totalCoin?: number; // School student coins
  class?: {
    id: number;
    classNumber: number;
    classLatter: string;
  };
  classTeacher?: {
    id: number;
    fullname: string;
    phone: string;
    photo: string | null;
  };
}

export interface ProfileResponse {
  success: boolean;
  data: any; // backend turli struktura qaytargani uchun
}

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Profile"],
  endpoints: (builder) => ({
    getProfile: builder.query<UserProfile, void>({
      query: () => ({
        url: "/users/profile",
        method: "GET",
      }),

      transformResponse: (response: any): UserProfile => {
        const user = response?.data ?? response;

        // 🔴 MUHIM VALIDATION
        if (!user?.id || !user?.role || !user?.status) {
          throw new Error("Incomplete profile data");
        }

        return {
          id: user.id,
          fullname: user.fullname ?? user.name ?? "",
          birthDay: user.birthdate ?? user.birthday ?? user.birthDay ?? "",
          email: user.email ?? "",
          phone: user.phone ?? "",
          photo: user.photo ?? null,
          role: user.role,
          status: user.status,
          branchId: user.branchId ?? null,
          branches: user.UserBranch ?? [],
          remainingDays: user.remainingDays ?? 0,
          totalCoin: user.totalCoin ?? 0,
          class: user.class ?? null,
          classTeacher: user.classTeacher ?? null,
        };
      },

      // Sahifalar orasida qayta yuklanmasin deb 60 sek cache
      keepUnusedDataFor: 5,
    }),

    updateProfile: builder.mutation({
      query: (body: FormData) => ({
        url: "/users/profile/me",
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["Profile"],
    }),

    // Student profile update - alohida endpoint
    updateStudentProfile: builder.mutation({
      query: (body: FormData) => ({
        url: "/users/profile/stundet/me",
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["Profile"],
    }),

    // Teacher profile update - alohida endpoint (CENTER va SCHOOL uchun)
    updateTeacherProfile: builder.mutation({
      query: (body: FormData) => ({
        url: "/users/profile/teacher/me",
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["Profile"],
    }),

    // School Student profile update - alohida endpoint
    updateSchoolStudentProfile: builder.mutation({
      query: (body: FormData) => ({
        url: "/users/profile/schoole-student/me",
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["Profile"],
    }),

    // Permissions
    getUserPermissionLabels: builder.query<any, void>({
      query: () => ({
        url: "/users/admin/label",
        method: "GET",
      }),
    }),
  }),
});

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUpdateStudentProfileMutation,
  useUpdateTeacherProfileMutation,
  useUpdateSchoolStudentProfileMutation,
  useGetUserPermissionLabelsQuery,
} = userApi;
