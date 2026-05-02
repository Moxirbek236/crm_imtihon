import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";

// ===================
// TYPES
// ===================

// GET /classes/{branchId}
export interface ClassItem {
  classId: number;
  className: string;
  description: string;
  room: string;
  price: number;
  classTeacher: string;
  studentCount: number;
}

// POST /classes
export interface CreateClassBody {
  branchId: number;
  price: number;
  classNumber: number;
  classLatter: string;
  classTeacherId: number;
  studentId: number[];
  roomId: number;
  subjects: {
    subjectId: number;
    teacherId: number;
  }[];
  description?: string;
}

// ===================
// API
// ===================

export const classesApi = createApi({
  reducerPath: "classesApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Classes", "Teacher Classes"],
  endpoints: (builder) => ({
    // GET /classes/all/{branchId} - to'liq ma'lumotlar
    getClassesByBranch: builder.query<any, any>({
      query: (params) => {
        if (typeof params === 'number' || typeof params === 'string') {
          return { url: `/classes/all/${params}`, method: "GET" };
        }

        let url = `/classes/all/${params.branchId}?`;
        if (params.status) url += `status=${params.status}&`;
        if (params.teacherId) url += `teacherId=${params.teacherId}&`;
        if (params.teacherName) url += `teacherName=${params.teacherName}&`;
        if (params.roomId) url += `roomId=${params.roomId}&`;
        if (params.sortBy) url += `sortBy=${params.sortBy}&`;
        if (params.order) url += `order=${params.order}&`;
        if (params.page) url += `page=${params.page}&`;
        if (params.limit) url += `limit=${params.limit}&`;

        // Remove trailing ? or & safely if there were no params or last char is &
        if (url.endsWith("?")) {
          url = url.slice(0, -1);
        } else if (url.endsWith("&")) {
          url = url.slice(0, -1);
        }

        return { url, method: "GET" };
      },
      providesTags: ["Classes"],
    }),

    // GET /classes/all-short-info/{branchId} - faqat classId va className
    getClassesShortInfo: builder.query<
      { success: boolean; data: { classId: number; className: string; description?: string }[] },
      number
    >({
      query: (branchId) => ({
        url: `/classes/all-short-info/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Classes"],
    }),

    // classes/one/id
    getClassById: builder.query<any, number>({
      query: (id) => ({
        url: `/classes/one/${id}`,
        method: "GET",
      }),
      transformResponse: (res: any) => res.data,
      providesTags: ["Classes"],
    }),
    getClassByIdTeacher: builder.query<any, number>({
      query: (classId) => ({
        url: `/teachers/subject/${classId}`,
        method: "GET",
      }),
      transformResponse: (res: any) => res.data,
      providesTags: ["Classes"],
    }),

    // POST /classes
    createClass: builder.mutation<any, CreateClassBody>({
      query: (body) => ({
        url: `/classes`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Classes"],
    }),

    // PUT /classes/{id}
    updateClass: builder.mutation<any, { id: number; body: CreateClassBody }>({
      query: ({ id, body }) => ({
        url: `/classes/${id}`,
        method: "PATCH",
        data: body,
      }),
      invalidatesTags: ["Classes"],
    }),

    // DELETE /classes/{id}
    deleteClass: builder.mutation<any, number>({
      query: (id) => ({
        url: `/classes/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Classes"],
    }),

    // classes/arxive/1
    getArchiveClass: builder.query<any, number>({
      query: (branchId) => ({
        url: `/classes/arxive/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Classes"],
    }),

    // unArchive classes/togle-status/2
    unArchiveClass: builder.mutation<any, number>({
      query: (id) => ({
        url: `/classes/togle-status/${id}`,
        method: "PATCH",
      }),
      invalidatesTags: ["Classes"],
    }),

    // classes/info/1
    getClassInfo: builder.query<any, number>({
      query: (branchId) => ({
        url: `/classes/info/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Classes"],
    }),

    // classes/history/15
    getClassHistory: builder.query<any, { id: number; page?: number; limit?: number }>({
      query: ({ id, page = 1, limit = 10 }) => ({
        url: `/classes/history/${id}?page=${page}&limit=${limit}`,
        method: "GET",
      }),
      providesTags: ["Classes"],
    }),

    // classes/school-teacher/my/classes/1
    getSchoolTeacherClasses: builder.query<any, { branchId: number }>({
      query: ({ branchId }) => ({
        url: `/classes/school-teacher/my/classes/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Teacher Classes"],
    }),

    getOneClassInfo: builder.query<any, number>({
      query: (classId) => ({
        url: `/classes/one/info/${classId}`,
        method: "GET",
      }),
      providesTags: ["Teacher Classes"],
    }),

    // classes/subjects/4?classId=1
    getClassSubjectsByClassId: builder.query<
      any,
      { branchId: number; classId: number }
    >({
      query: ({ branchId, classId }) => ({
        url: `/classes/subjects/${branchId}?classId=${classId}`,
        method: "GET",
      }),
      providesTags: ["Classes"],
    }),
    // classes/export-excel
    exportClasses: builder.mutation<Blob, { branchId: number }>({
      query: ({ branchId }) => ({
        url: `/classes/export-excel?branchId=${branchId}`,
        method: "GET",
        responseType: "blob",
      }),
    }),
  }),
});

export const {
  useGetClassesByBranchQuery,
  useGetClassesShortInfoQuery,
  useGetClassByIdQuery,
  useCreateClassMutation,
  useUpdateClassMutation,
  useDeleteClassMutation,
  useGetArchiveClassQuery,
  useUnArchiveClassMutation,
  useGetClassInfoQuery,
  useGetClassHistoryQuery,
  useGetClassSubjectsByClassIdQuery,
  useGetClassByIdTeacherQuery,
  // ------------- School Teacher -------------
  useGetSchoolTeacherClassesQuery,
  useGetOneClassInfoQuery,
  useExportClassesMutation,
} = classesApi;
