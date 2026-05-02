import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";

// --- Types ---
export interface CoinRatingUser {
  id: number;
  fullName: string;
  role: "TEACHER" | "STUDENT" | "ADMIN" | "CREATOR";
  totalPlus: number;
  totalMinus: number;
  result: number;
  photo: string;
}

export interface CoinGiver {
  name: string;
  photo: string;
}

export interface CoinReciver {
  name: string;
  photo: string;
}

export interface CoinHistory {
  giver: CoinGiver;
  receiver: CoinReciver;
  category: string;
  branch: string;
  count: number;
  role: string;
  date: string;
}

export interface CreateCoinRequest {
  coinCategoryId: number;
  count: number;
  receivedUserId?: number;
  receivedStudentId?: string;
  receivedTeacherId?: number;
  receivedSchoolStudentId?: number;
  lessonStart?: number;
  givenDate: string;
  subjectId?: number;
  branchId: number;
}

export interface CreateCoinResponse {
  success: boolean;
  data: unknown;
}

export interface CreateBulkCoinRequest {
  coinCategoryId: number;
  receivedStudents?: Array<{
    id: string | number;
    count: number;
  }>;
  receivedSchoolStudents?: Array<{
    id: string | number;
    count: number;
  }>;
  receivedTeachers?: Array<{
    id: string | number;
    count: number;
  }>;
  receivedUsers?: Array<{
    id: string | number;
    count: number;
  }>;
  subjectId?: number;
  groupId?: number;
  classId?: number;
  lessonStart?: number;
  givenDate: string;
  branchId: number;
}

export const coinsApi = createApi({
  reducerPath: "coinsApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Coins", "CoinRating", "CoinHistory"],

  endpoints: (builder) => ({
    // --- GET: Filialga qarab reyting (eng ko'p coins olganlar) ---
    getCoinRatingByBranch: builder.query<
      any,
      {
        branchId: number;
        type: "ALL" | "STUDENT" | "TEACHER" | "ADMIN";
        page?: number;
        limit?: number;
        startDate?: string;
        endDate?: string;
        teacherId?: number;
        groupId?: number;
        courseId?: number;
        subjectId?: number;
        classId?: number;
      }
    >({
      query: ({ branchId, page = 1, limit = 10, startDate, endDate, teacherId, groupId, courseId, subjectId, classId, ...params }) => {
        const queryParams: any = { ...params };
        if (page) queryParams.page = page.toString();
        if (limit) queryParams.limit = limit.toString();
        if (startDate) queryParams.startDate = startDate;
        if (endDate) queryParams.endDate = endDate;
        if (teacherId) queryParams.teacherId = teacherId.toString();
        if (groupId) queryParams.groupId = groupId.toString();
        if (courseId) queryParams.courseId = courseId.toString();
        if (subjectId) queryParams.subjectId = subjectId.toString();
        if (classId) queryParams.classId = classId.toString();

        return {
          url: `/coins/rating/${branchId}`,
          method: "GET",
          params: queryParams,
        };
      },
      providesTags: ["CoinRating"],
    }),

    // coins/group/students/1?month=2025-12&onlyActive=true GET GROUP STUDENT COINS
    getGroupStudentCoins: builder.query<
      { success: boolean; data: any },
      { groupId: number; date: string; onlyActive?: boolean }
    >({
      query: ({ groupId, date, onlyActive }) => {
        const params: any = { month: date };
        if (onlyActive) params.onlyActive = onlyActive;

        return {
          url: `/coins/group/students/${groupId}`,
          method: "GET",
          params,
        };
      },
      providesTags: ["Coins", "CoinRating", "CoinHistory"],
    }),

    // --- GET: Filialga qarab coins tarixi ---
    getCoinHistoryByBranch: builder.query<
      { success: boolean; data: CoinHistory[]; pagination?: { total: number; page: number; limit: number; totalPages: number } },
      { branchId: number; page?: number; limit?: number }
    >({
      query: ({ branchId, page = 1, limit = 10 }) => ({
        url: `/coins/history/${branchId}`,
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["CoinHistory"],
    }),

    // --- POST: Yangi coin berish ---
    createCoin: builder.mutation<CreateCoinResponse, CreateCoinRequest>({
      query: (body) => ({
        url: "/coins",
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Coins", "CoinRating", "CoinHistory"],
    }),

    // --- POST: Bir nechta talabalar uchun coin berish (many) ---
    createBulkCoin: builder.mutation<CreateCoinResponse, CreateBulkCoinRequest>({
      query: (body) => ({
        url: "/coins/many",
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Coins", "CoinRating", "CoinHistory"],
    }),

    // --------------- SCHOOl MODE ---------------
    // coins/school-students/15?date=2025-11-22
    getSchoolCoins: builder.query<any, { classId: number; date: string }>({
      query: ({ classId, date }) => ({
        url: `/coins/school-students/${classId}?date=${date}`,
        method: "GET",
      }),
      providesTags: ["Coins"],
    }),
    getTeacherTopTen: builder.query<any, number>({
      query: (branchId) => ({
        url: `/coins/rating/teachers/top-10/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Coins"],
    }),

    // NEW: For school students (non-private)
    getSchoolStudentRating: builder.query<
      any,
      {
        branchId: number;
        page?: number;
        limit?: number;
        startDate?: string;
        endDate?: string;
        teacherId?: number;
        groupId?: number;
        courseId?: number;
        subjectId?: number;
        classId?: number;
      }
    >({
      query: ({ branchId, page = 1, limit = 10, startDate, endDate, teacherId, groupId, courseId, subjectId, classId }) => {
        const params: any = {
          type: "SCHOOL_STUDENT",
          page,
          limit,
        };
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        if (teacherId) params.teacherId = teacherId;
        if (groupId) params.groupId = groupId;
        if (courseId) params.courseId = courseId;
        if (subjectId) params.subjectId = subjectId;
        if (classId) params.classId = classId;

        return {
          url: `/coins/rating/${branchId}`,
          method: "GET",
          params,
        };
      },
      providesTags: ["Coins"],
    }),


    // coins/class/school-students/4?classId=9&subjectId=1&month=2025-12
    getSchoolClassStudentsCoins: builder.query<
      any,
      { branchId: number; classId: number; subjectId: number; month: string }
    >({
      query: ({ branchId, classId, subjectId, month }) => ({
        url: `/coins/class/school-students/${branchId}?classId=${classId}&subjectId=${subjectId}&month=${month}`,
        method: "GET",
      }),
      providesTags: ["Coins"],
    }),

    // NEW: For school class students 
    getSchoolClassStudentRating: builder.query<
      any,
      {
        branchId: number;
        classId: number;
        page?: number;
        limit?: number;
        startDate?: string;
        endDate?: string;
      }
    >({
      query: ({ branchId, classId, page = 1, limit = 10, startDate, endDate }) => {
        const params: any = {};
        if (page) params.page = page.toString();
        if (limit) params.limit = limit.toString();
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        return {
          url: `/coins/rating/schoole-student/by-class/${branchId}/${classId}`,
          method: "GET",
          params,
        };
      },
      providesTags: ["Coins"],
    }),

    getSchoolStudentCoins: builder.query<
      any,
      { id: number | string; type?: string; branchId: number | string; page?: number; limit?: number }
    >({
      query: ({ id, type, branchId, page, limit }) => ({
        url: `/students/schoole-student/coins/${id}`,
        method: "GET",
        params: { type, branchId, page, limit },
      }),
      providesTags: ["Coins"],
    }),
    getGroupRating: builder.query<any, { branchId: number; groupId: number; page?: number; limit?: number }>({
      query: ({ branchId, groupId, page = 1, limit = 10 }) => ({
        url: `/coins/rating/student/oneGroup/${branchId}`,
        method: "GET",
        params: { groupId, page, limit },
      }),
      providesTags: ["CoinRating"],
    }),
  }),
});

export const {
  useGetCoinRatingByBranchQuery,
  useGetGroupStudentCoinsQuery,
  useGetCoinHistoryByBranchQuery,
  useCreateCoinMutation,
  useCreateBulkCoinMutation,
  useGetSchoolCoinsQuery,
  useGetTeacherTopTenQuery,
  useGetSchoolStudentRatingQuery,
  useGetSchoolClassStudentsCoinsQuery,
  useGetSchoolClassStudentRatingQuery,
  useGetSchoolStudentCoinsQuery,
  useGetGroupRatingQuery,
} = coinsApi;
