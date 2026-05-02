import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import { createApi } from "@reduxjs/toolkit/query/react";
import type { Branch, BranchCreateInput } from "@/zodSchemas/branchSchema";

interface BranchResponse {
  success: boolean;
  data: Branch[];
}

// 🔹 1. Jadval (schedule) uchun interfeys
export interface LessonSchedule {
  id: number;
  name: string;
  startTime: string;
  courseName: string;
  durationMinut: number;
  color: string;
  room: {
    id: number;
    name: string;
  };
}

// 🔹 2. Dashboard info uchun interfeys
export interface BranchDashboardInfo {
  students: number;
  groups: number;
  leftStudents: number;
  freezeStudents: number;
  allPaments: number;
  debtorCount: number;
}
export interface BranchDashboardInfoPrivate {
  students: number;
  groups: number;
  leftStudents: number;
  freezeStudents: number;
  allPaments: number;
  debtorCount: number;
}

export interface ScheduleResponse {
  success: boolean;
  data: LessonSchedule[];
}

export interface RangeResponse {
  success: boolean;
  data: {
    earliest: string;
    latest: string;
  };
}

export interface BranchDashboardInfoPrivate {
  class: number;
  product: number;
  teachers: number;
  activeStudents: number;
  arxiveStudents: number;
  products: number;
  subjects: number;
}

export const branchesApi = createApi({
  reducerPath: "branchesApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Branches", "Schedule", "Dashboard"],
  endpoints: (builder) => ({
    // 🔹 GET all branches (full data)
    getBranches: builder.query<any, "ACTIVE" | "INACTIVE">({
      queryFn: () => ({
        data: [{ id: 1, name: "Asosiy" }],
      }),
      providesTags: ["Branches"],
    }),

    // 🔹 GET branch id-name pairs (lightweight)
    getBranchIdNames: builder.query<{ id: number; name: string }[], "ACTIVE" | "INACTIVE">({
      queryFn: () => ({
        data: [{ id: 1, name: "Asosiy" }],
      }),
      providesTags: ["Branches"],
    }),

    // branches/lessons/range/1 max min vaqtlar ko'rsatish
    getBranchRangesTime: builder.query<RangeResponse, number>({
      queryFn: () => ({
        data: { success: true, data: { earliest: "09:00", latest: "18:00" } },
      }),
    }),

    // 🔹 CREATE a branch
    createBranch: builder.mutation<Branch, BranchCreateInput>({
      query: (data) => ({
        url: "/branches",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Branches"],
    }),

    // 🔹 UPDATE a branch
    updateBranch: builder.mutation<
      Branch,
      { id: number; data: BranchCreateInput }
    >({
      query: ({ id, data }) => ({
        url: `/branches/${id}`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["Branches"],
    }),

    // 🔹 DELETE a branch
    deleteBranch: builder.mutation<void, number>({
      query: (id) => ({
        url: `/branches/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Branches"],
    }),

    // 🔹 TOGGLE branch status
    toggleBranchStatus: builder.mutation<void, number>({
      query: (id) => ({
        url: `/branches/status/${id}`,
        method: "PATCH",
      }),
      invalidatesTags: ["Branches"],
    }),

    // 🆕 🔹 GET branch lesson schedule
    getBranchSchedule: builder.query<
      ScheduleResponse,
      { branchId: number; days?: "ODD" | "EVEN" | "OTHER" }
    >({
      queryFn: () => ({
        data: { success: true, data: [] },
      }),
      providesTags: ["Schedule"],
    }),

    // 🆕 🔹 GET branch dashboard info
    getBranchDashboardInfo: builder.query<BranchDashboardInfo, number>({
      async queryFn(_branchId, _api, _extraOptions, baseQuery) {
        const [students, groups] = await Promise.all([
          baseQuery({ url: "/students", method: "GET" }) as any,
          baseQuery({ url: "/groups/all", method: "GET" }) as any,
        ]);

        return {
          data: {
            students: students.data?.data?.length || 0,
            groups: groups.data?.data?.length || 0,
            leftStudents: 0,
            freezeStudents: 0,
            allPaments: 0,
            debtorCount: 0,
          },
        };
      },
      providesTags: ["Dashboard"],
    }),
    getBranchDashboardInfoPrivate: builder.query<
      BranchDashboardInfoPrivate,
      number
    >({
      query: (branchId) => ({
        url: `/branches/school/reports/${branchId}`,
        method: "GET",
      }),
      transformResponse: (response: {
        success?: boolean;
        seccess?: boolean;
        data: BranchDashboardInfoPrivate;
      }) => response.data,
      providesTags: ["Dashboard"],
    }),
    getBranchDashboardInfoPrivateTeacher: builder.query<any, number>({
      query: (branchId) => ({
        url: `/teachers/school-dashboard-info/${branchId}`,
        method: "GET",
      }),

      providesTags: ["Dashboard"],
    }),
  }),
});

export const {
  useGetBranchesQuery,
  useGetBranchIdNamesQuery,
  useGetBranchRangesTimeQuery,
  useCreateBranchMutation,
  useUpdateBranchMutation,
  useDeleteBranchMutation,
  useToggleBranchStatusMutation,
  useGetBranchScheduleQuery,
  useGetBranchDashboardInfoQuery,
  useGetBranchDashboardInfoPrivateQuery,
  useGetBranchDashboardInfoPrivateTeacherQuery,
} = branchesApi;
