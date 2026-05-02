import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  ArchivedTeachersResponse,
  TeacherCoinsResponse,
  TeacherGroupMember,
  TeachersResponse,
  TeacherBusyScheduleResponse,
  TeacherSubjectsResponse,
  TeacherPurchaseHistoryResponse,
} from "./teacher.types";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";

export const teacherApi = createApi({
  reducerPath: "teacherApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Teachers", "Coins", "SchoolTeachers"],
  endpoints: (builder) => ({
    // 🟢 GET all teachers with limit=20
    // In your teacherApi.ts file, update the getAllTeachers query
    getAllTeachers: builder.query<
      TeachersResponse,
      {
        page?: number;
        limit?: number;
        search?: string;
      }
    >({
      query: ({ page, limit, search }) => {
        const params: Record<string, string> = {};

        // Pagination parameters
        if (page) params.page = page.toString();
        if (limit) params.limit = limit.toString();
        if (search) params.search = search;

        return {
          url: `/teachers`,
          method: "GET" as const,
          params: Object.keys(params).length ? params : undefined,
        };
      },
      transformResponse: (response: any, _meta, arg) => ({
        success: response?.success ?? true,
        data: (response?.data || []).map((teacher: any) => ({
          ...teacher,
          fullname: `${teacher.first_name || ""} ${teacher.last_name || ""}`.trim(),
          createdAt: teacher.created_at,
        })),
        total: response?.data?.length || 0,
        page: arg?.page || 1,
        limit: arg?.limit || 10,
        totalPages: 1,
      }),
      providesTags: ["Teachers"],
    }),

    // 🔵 GET single teacher by ID
    getTeacherById: builder.query<any, { id: number }>({
      query: ({ id }) => ({
        url: `/teachers/single/${id}`,
        method: "GET",
      }),
      providesTags: ["Teachers"],
    }),

    // 🔵 GET teachers by groupId
    getTeachersByGroup: builder.query<
      TeacherGroupMember[],
      { groupId: number }
    >({
      query: ({ groupId }) => ({
        url: `/teachers/group/${groupId}`,
        method: "GET" as const,
      }),
      providesTags: ["Teachers"],
    }),

    // Get Archived Teachers
    getArchivedTeachers: builder.query<
      ArchivedTeachersResponse,
      { limit?: number; page?: number }
    >({
      query: ({ limit = 10, page = 1 }) => ({
        url: `/teachers/history?limit=${limit}&page=${page}`,
        method: "GET",
      }),
      providesTags: ["Teachers"],
    }),

    // ✅ Excel export - MUTATION ga o'zgartirdik
    exportTeachers: builder.mutation<Blob, void>({
      query: () => ({
        url: `/teachers/excel/export/1`,
        method: "GET",
        responseType: "blob",
      }),
    }),

    // 🟡 CREATE teacher
    createTeacher: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: "/teachers",
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["Teachers"],
    }),

    // 🟣 UPDATE teacher
    updateTeacher: builder.mutation<
      any,
      { id: number; formData?: FormData; jsonData?: any }
    >({
      query: ({ id, formData, jsonData }) => ({
        url: `/teachers/${id}`,
        method: "PUT",
        data: formData || jsonData,
      }),
      invalidatesTags: ["Teachers"],
    }),

    // 🔴 DELETE teacher
    deleteTeacher: builder.mutation<any, number>({
      query: (id) => ({
        url: `/teachers/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Teachers", "SchoolTeachers"],
    }),

    // 🟢 GET teacher coins ("RECEIVED" | "GIVEN_PLUS" | "SPENT" | "GIVEN_MINUS")
    getTeacherCoins: builder.query<
      TeacherCoinsResponse,
      {
        id: number;
        type: "RECEIVED" | "GIVEN" | "SPENT";
        page?: number;
        limit?: number;
      }
    >({
      query: ({ id, type, page, limit }) => ({
        url: `/teachers/coins/${id}`,
        method: "GET",
        params: { type, page, limit },
      }),
      providesTags: ["Teachers"],
    }),

    getTeacherPurchaseHistory: builder.query<
      TeacherPurchaseHistoryResponse,
      {
        recivedId: number;
        role: "TEACHER" | "STUDENT";
        page?: number;
        limit?: number;
      } // page va limit qo'shildi
    >({
      query: ({ recivedId, role, page, limit }) => ({
        url: `/product/history/${role}`, // dinamik URL
        method: "GET",
        params: { recivedId, page, limit },
      }),
      providesTags: ["Teachers"],
    }),

    // 🔹 Coin summary
    getTeacherCoinSummary: builder.query<
      {
        success: boolean;
        data: { givenCoins: number; receivedCoins: number; spentCoins: number };
      },
      { id: number }
    >({
      query: ({ id }) => ({
        url: `/teachers/coin-summary/${id}`,
        method: "GET",
      }),
      providesTags: ["Teachers"],
    }),

    // changeTeachrStatus  teachers/status/1
    updateTeacherStatus: builder.mutation<any, { id: number; status: string }>({
      query: ({ id, status }) => ({
        url: `/teachers/status/${id}?status=${status}`,
        method: "PATCH",
      }),
      invalidatesTags: ["Teachers", "SchoolTeachers"],
    }),

    // Teacher App Apis

    // teachers/info/1 branchId
    getTeacherInfo: builder.query<{ success: boolean; data: any }, void>({
      query: () => ({
        url: `/teachers/info/1`,
        method: "GET",
      }),
      providesTags: ["Teachers"],
    }),

    // get teachers/profile/1 teacherProfile
    getTeacherProfile: builder.query<{ success: boolean; data: any }, void>({
      query: () => ({
        url: `/teachers/profile/1`,
        method: "GET",
      }),
      providesTags: ["Teachers"],
    }),

    // teachers/excel-upload/3 POST branchId
    uploadTeacherExcel: builder.mutation<
      any,
      { formData: FormData }
    >({
      query: ({ formData }) => ({
        url: `/teachers/excel-upload/1`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["Teachers"],
    }),

    // ---------------------- SCHOOL APP APIS ---------------------- //
    // teachers/school-teacher/1 branchId
    // 🟢 GET all school teachers with optional pagination
    getSchoolTeachersAll: builder.query<
      { success: boolean; data: any },
      { page?: number; limit?: number; search?: string }
    >({
      query: ({ page, limit, search }) => {
        const params: Record<string, string> = {};
        if (page) params.page = page.toString();
        if (limit) params.limit = limit.toString();
        if (search) params.search = search;

        return {
          url: `/teachers/school-teacher/1`,
          method: "GET",
          params: Object.keys(params).length ? params : undefined,
        };
      },
      providesTags: ["SchoolTeachers"],
    }),

    // create teachers/school-teacher
    createSchoolTeacher: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: `/teachers/school-teacher`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["SchoolTeachers", "Teachers"],
    }),

    // Update school teacher teachers/school-teacher/1
    updateSchoolTeacher: builder.mutation<
      any,
      { id: number; formData: FormData }
    >({
      query: ({ id, formData }) => ({
        url: `/teachers/school-teacher/${id}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["SchoolTeachers", "Teachers"],
    }),

    // Fanlar uchun - teachers/classes/10?teacherId=11

    getTeacherSubjects: builder.query<
      TeacherSubjectsResponse,
      { branchId: number; teacherId: number }
    >({
      query: ({ branchId, teacherId }) => ({
        url: `/teachers/classes/${branchId}?teacherId=${teacherId}`,
        method: "GET",
      }),
      providesTags: ["SchoolTeachers"],
    }),

    // GET /api/v1/schedules/teacher/busy/{branchId}?techerId={teacherId}
    getTeacherBusySchedule: builder.query<
      TeacherBusyScheduleResponse,
      { branchId: number; teacherId: number }
    >({
      query: ({ branchId, teacherId }) => ({
        url: `/schedules/teacher/busy/${branchId}?techerId=${teacherId}`,
        method: "GET",
      }),
      providesTags: ["SchoolTeachers"],
    }),

    // Sinf rahbarligi uchun - classes/school-teacher/my/classes/10
    getSchoolTeacherMyClasses: builder.query<
      { success: boolean; data: any },
      { branchId: number; teacherId?: number }
    >({
      query: ({ branchId, teacherId }) => ({
        url: `/classes/school-teacher/my/classes/${branchId}${teacherId ? `?teacherId=${teacherId}` : ""}`,
        method: "GET",
      }),
      providesTags: ["SchoolTeachers"],
    }),

    // teachers/class/single/1?classId=1
    getClassSingle: builder.query<
      { success: boolean; data: any },
      { branchId: number; classId: number }
    >({
      query: ({ branchId, classId }) => ({
        url: `/teachers/class/single/${branchId}?classId=${classId}`,
        method: "GET",
      }),
      providesTags: ["SchoolTeachers"],
    }),

    // 🔹 GET single school teacher (subjects bilan)
    getSingleSchoolTeacher: builder.query<
      { success: boolean; data: any },
      number
    >({
      query: (teacherId) => ({
        url: `/teachers/single/school-teacher/${teacherId}`,
        method: "GET",
      }),
      providesTags: ["SchoolTeachers"],
    }),



    //teachers/arxive/1
    getArchivedTeachersSchool: builder.query<
      { success: boolean; data: any; meta?: any },
      { branchId: number; page?: number; limit?: number }
    >({
      query: ({ branchId, page, limit }) => {
        const params: Record<string, string> = {};
        if (page) params.page = page.toString();
        if (limit) params.limit = limit.toString();

        return {
          url: `/teachers/arxive/${branchId}`,
          method: "GET",
          params: Object.keys(params).length ? params : undefined,
        };
      },
      providesTags: ["SchoolTeachers"],
    }),

    // teachers/status/2 unArchive
    unArchiveTeacher: builder.mutation<any, number>({
      query: (id) => ({
        url: `/teachers/status/${id}`,
        method: "PATCH",
      }),
      invalidatesTags: ["SchoolTeachers"],
    }),

    // Get teachers/not-class/1
    getTeachersNotGroup: builder.query<
      { success: boolean; data: any; meta?: any },
      { branchId: number; search?: string; page?: number; limit?: number }
    >({
      query: ({ branchId, search, page, limit }) => {
        const params: Record<string, string> = {};
        if (search) params.search = search;
        if (page) params.page = page.toString();
        if (limit) params.limit = limit.toString();

        return {
          url: `/teachers/not-class/${branchId}`,
          method: "GET",
          params: Object.keys(params).length ? params : undefined,
        };
      },
      providesTags: ["SchoolTeachers"],
    }),

    // ---------------------- TEACHER SCHEDULE APIS ---------------------- //
    // GET /api/v1/teachers/subject/{classId} - TEACHER roli uchun sinf fanlari
    getTeacherSubjectsByClass: builder.query<
      { success: boolean; data: any },
      number
    >({
      query: (classId) => ({
        url: `/teachers/subject/${classId}`,
        method: "GET",
      }),
      providesTags: ["SchoolTeachers"],
    }),

    // GET /api/v1/teachers/subjects/{classId}/{teacherId} - CREATOR/ADMIN uchun
    getTeacherSubjectsByClassAndTeacher: builder.query<
      { success: boolean; data: any },
      { classId: number; teacherId: number }
    >({
      query: ({ classId, teacherId }) => ({
        url: `/teachers/subjects/${classId}/${teacherId}`,
        method: "GET",
      }),
      providesTags: ["SchoolTeachers"],
    }),
  }),
});

export const {
  useGetAllTeachersQuery,
  useExportTeachersMutation,
  useCreateTeacherMutation,
  useUpdateTeacherMutation,
  useDeleteTeacherMutation,
  useGetTeacherByIdQuery,
  useGetTeachersByGroupQuery,
  useGetTeacherCoinsQuery,
  useGetTeacherCoinSummaryQuery,
  useGetArchivedTeachersQuery,
  useUpdateTeacherStatusMutation,

  // Excel Upload
  useUploadTeacherExcelMutation,

  // Teacher App Apis
  useGetTeacherInfoQuery,
  useGetTeacherProfileQuery,

  // School App Apis
  useGetSchoolTeachersAllQuery,
  useCreateSchoolTeacherMutation,
  useUpdateSchoolTeacherMutation,
  useGetTeacherSubjectsQuery,
  useGetSingleSchoolTeacherQuery,
  useGetSchoolTeacherMyClassesQuery,
  useGetTeacherBusyScheduleQuery,
  useGetClassSingleQuery,
  useGetArchivedTeachersSchoolQuery,
  useUnArchiveTeacherMutation,
  useGetTeachersNotGroupQuery,
  useGetTeacherPurchaseHistoryQuery,

  // Teacher Schedule APIs
  useGetTeacherSubjectsByClassQuery,
  useGetTeacherSubjectsByClassAndTeacherQuery,
} = teacherApi;
