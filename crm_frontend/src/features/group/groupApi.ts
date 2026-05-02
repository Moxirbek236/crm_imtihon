import { paymentsApi } from "../payment/paymentApi";
import { studentApi } from "../student/studentApi";
import { teacherApi } from "../teacher/teacherApi";
import type { DiscountData } from "@/components/_studentProfile/StudentProfileRight";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// 🔹 Teacher interface
export interface Teacher {
  id: number;
  fullname: string;
  email?: string;
  photo?: string;
}

// 🔹 Course interface
export interface Course {
  id: number;
  name: string;
  durationMinut: number;
}

// 🔹 Room interface
export interface Room {
  id: number;
  name: string;
}

// 🔹 Student count wrapper
export interface StudentGroup {
  student: {
    _count: {
      studentGroup: number;
    };
  };
}

// 🔹 Group interface
export interface Group {
  id: number;
  name: string;
  status: "ACTIVE" | "FREEZ" | "INACTIVE" | "DELETE";
  days: number[];
  startTime: string;
  startDate: string;
  endDate: string;
  course: Course;
  room: Room;
  teachers: Teacher[];
  student_count: number;
  createdAt: string;
  isFreezed?: boolean;
  user: {
    name: string;
  };
}

// 🔹 Response types
export interface GroupsResponse {
  success: boolean;
  data: Group[];
  pagination?: {
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  };
  message?: string;
}

export interface GroupResponse {
  id: number;
  name: string;
  status: "ACTIVE" | "FREEZ";
  course: {
    name: string;
    price: number;
    days: number[];
    duration: string;
    startDate: string;
    endDate: string;
    startTime: string;
  };
  room: {
    id?: number;
    name: string;
  };
  teachers: { id: number; fullname: string; phone: string; photo: string }[];
  students: { id: number; fullname: string; phone: string; photo: string, hasDebt: boolean }[];
}

// ✅ 🔹 Report response type (для /groups/report)
export interface GroupReportResponse {
  success: boolean;
  data: {
    _count: {
      group: number;
      Teacher: number;
      student: number;
    };
    teachers: { photo: string | null }[];
    students: { photo: string | null }[];
  };
}

// 🔹 Requests
export interface CreateGroupRequest {
  name: string;
  courseId: number;
  days: number[];
  startTime: string;
  startDate: string;
  endDate: string;
  roomId: number;
  teachers: number[];
  students?: string[];
}

export interface UpdateGroupRequest {
  name?: string;
  courseId?: number;
  days?: number[];
  startTime?: string;
  startDate?: string;
  endDate?: string;
  roomId?: number;
  teachers?: number[];
  students?: string[];
}

export const groupApi = createApi({
  reducerPath: "groupApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Group", "ArchivedGroup", "Discounts"],
  keepUnusedDataFor: 300, // 5 daqiqa cache
  endpoints: (builder) => ({
    // In your groupApi.ts file, update getAllGroups query
    getAllGroups: builder.query<
      GroupsResponse,
      {
        status?: "ACTIVE" | "INACTIVE" | "FREEZ" | "ALL" | "EXIT" | "EXITE" | "DELETE";
        page?: number;
        limit?: number;
        search?: string;
        days?: number[];
        startDate?: string;
        endDate?: string;
        teacherId?: number;
        teacherName?: string;
        courseId?: number;
        courseName?: string;
        today?: boolean;
        lessonType?: "ODD" | "EVEN" | "SUNDAY";
        sortBy?: "course" | "teacher" | "room" | "createdAt";
        order?: "asc" | "desc";
      }
    >({
      query: ({
        status,
        page = 1,
        limit = 10,
        search,
        days,
        startDate,
        endDate,
        teacherId,
        teacherName,
        courseId,
        courseName,
        today,
        lessonType,
        sortBy,
        order,
      }) => {
        const params = new URLSearchParams();
        if (status && status !== "ALL") params.append("status", status);
        params.append("page", page.toString());
        params.append("limit", limit.toString());

        if (search) params.append("search", search);
        if (days && days.length > 0) {
          days.forEach(day => params.append("days", day.toString()));
        }
        if (startDate) params.append("startDate", startDate);
        if (endDate) params.append("endDate", endDate);
        if (teacherId) params.append("teacherId", teacherId.toString());
        if (teacherName) params.append("teacherName", teacherName);
        if (courseId) params.append("courseId", courseId.toString());
        if (courseName) params.append("courseName", courseName);
        if (today !== undefined) params.append("today", today.toString());
        if (lessonType) params.append("lessonType", lessonType);
        if (sortBy) params.append("sortBy", sortBy);
        if (order) params.append("order", order);

        return {
          url: `/groups/all?${params.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => ({
        ...response,
        data: (response?.data || []).map((group: any) => ({
          ...group,
          course: group.courses,
          room: group.rooms,
          teachers: group.teachers ? [group.teachers] : [],
          startTime: group.start_time,
          startDate: group.start_date,
          days: group.week_day || [],
          student_count: group.student_count || 0,
        })),
      }),
      providesTags: ["Group"],
    }),

    // ✅ Исправлено — используем правильный тип
    getGroupReport: builder.query<GroupReportResponse, number>({
      queryFn: () => ({
        data: {
          success: true,
          data: {
            _count: { group: 0, Teacher: 0, student: 0 },
            teachers: [],
            students: [],
          },
        },
      }),
      providesTags: ["Group"],
    }),
    getGroupsForModal: builder.query<any, { status?: string; search?: string }>({
      query: ({ status, search }) => {
        const params = new URLSearchParams();
        if (status) params.append("status", status);
        if (search) params.append("search", search);
        return {
          url: `/groups/1?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Group"],
    }),
    // Guruh tarixini olish
    getGroupHistory: builder.query<
      any,
      { id: number; branchId: number; month: string; page?: number; limit?: number }
    >({
      query: ({ id, branchId, month, page, limit }) => {
        const params = new URLSearchParams({
          branchId: branchId.toString(),
          month,
        });
        if (page) params.append("page", page.toString());
        if (limit) params.append("limit", limit.toString());

        return {
          url: `/groups/${id}/history?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Group"],
    }),

    // Group Coins Schedule /groups/3/coins?branchId=1&month=2025-10
    getGroupCoinsSchedule: builder.query<
      any,
      { id: number; branchId: number; month: string }
    >({
      query: ({ id, branchId, month }) => ({
        url: `/groups/${id}/coins?branchId=${branchId}&month=${month}`,
        method: "GET",
      }),
      providesTags: ["Group"],
    }),

    getGroupById: builder.query<
      GroupResponse,
      { id: number; branchId: number }
    >({
      query: ({ id, branchId }) => ({
        url: `/groups/one/${id}?branchId=${branchId}`,
        method: "GET",
      }),
      providesTags: (_result, _error, arg) => [
        "Group",
        { type: "Group" as const, id: arg.id },
      ],
    }),

    createGroup: builder.mutation<GroupResponse, CreateGroupRequest>({
      query: (body) => ({
        url: `/groups`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Group"],
    }),

    updateGroup: builder.mutation<
      GroupResponse,
      { id: number; body: UpdateGroupRequest }
    >({
      query: ({ id, body }) => ({
        url: `/groups/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: (_result, _error, arg) => [
        "Group",
        { type: "Group" as const, id: arg.id },
      ],
    }),

    deleteGroup: builder.mutation<
      { success: boolean; message: string },
      number
    >({
      query: (id) => ({
        url: `/groups/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Group"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          // Guruh o'chirilganda teacher tableni ham yangilash
          dispatch(teacherApi.util.invalidateTags(["Teachers"]));
        } catch { }
      },
    }),
    getDiscountsByBranch: builder.query<
      {
        success: boolean;
        data: DiscountData[];
      },
      number
    >({
      query: (branchId) => ({
        url: `/students/discount-all/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Discounts"],
    }),
    getStudentDiscounts: builder.query<
      {
        success: boolean;
        data: DiscountData[];
      },
      { branchId: number; studentId: number; status?: string }
    >({
      query: ({ branchId, studentId, status }) => {
        const params = new URLSearchParams();
        params.append("studentId", studentId.toString());
        if (status) params.append("status", status);
        return {
          url: `/students/discount-one/${branchId}?${params.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => {
        // Normalize response to ensure data is an array and use success field
        const data = response.data;
        return {
          success: response.status || response.success,
          data: Array.isArray(data) ? data : data ? [data] : [],
        };
      },
      providesTags: ["Discounts"],
    }),
    // groups/status/1 to freeze or unfreeze a group
    updateGroupStatus: builder.mutation<
      { success: boolean; message: string },
      { id: number; status: string }
    >({
      query: ({ id, status }) => ({
        url: `/groups/status/${id}?status=${status}`,
        method: "PATCH",
      }),
      invalidatesTags: ["Group", "ArchivedGroup"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          // Guruh statusi o'zgarganda teacher tableni ham yangilash
          dispatch(teacherApi.util.invalidateTags(["Teachers"]));
        } catch { }
      },
    }),
    updateDiscount: builder.mutation({
      query: ({ branchId, body }) => ({
        url: `/students/discount/${branchId}`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Discounts"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(studentApi.util.invalidateTags(["StudentPayment"]));
          dispatch(paymentsApi.util.invalidateTags(["Payments"]));
        } catch { }
      },
    }),
    editDiscount: builder.mutation({
      query: ({ id, branchId, body }) => ({
        url: `/students/student-group-discount/${id}?branchId=${branchId}`,
        method: "PATCH",
        data: body,
      }),
      invalidatesTags: ["Discounts"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(studentApi.util.invalidateTags(["StudentPayment"]));
          dispatch(paymentsApi.util.invalidateTags(["Payments"]));
        } catch { }
      },
    }),
    deleteDiscount: builder.mutation({
      query: ({ id, branchId, body }) => ({
        url: `/students/student-group-discount/${id}?branchId=${branchId}`,
        method: "DELETE",
        data: body,
      }),
      invalidatesTags: ["Discounts"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(studentApi.util.invalidateTags(["StudentPayment"]));
          dispatch(paymentsApi.util.invalidateTags(["Payments"]));
        } catch { }
      },
    }),
    getArchivedGroups: builder.query({
      query: (params: { branchId: number }) => {
        const queryParams = new URLSearchParams();
        if (params.branchId) {
          queryParams.append("branchId", params.branchId.toString());
        }
        return {
          url: `/groups/archive${queryParams.toString() ? `?${queryParams.toString()}` : ""
            }`,
          method: "GET",
        };
      },
      providesTags: ["ArchivedGroup"],
    }),
  }),
});

export const {
  useGetAllGroupsQuery,
  useGetGroupsForModalQuery,
  useGetArchivedGroupsQuery,
  useGetGroupHistoryQuery,
  useGetGroupCoinsScheduleQuery,
  useGetDiscountsByBranchQuery,
  useGetStudentDiscountsQuery,
  useGetGroupByIdQuery,
  useGetGroupReportQuery,
  useUpdateDiscountMutation,
  useEditDiscountMutation,
  useCreateGroupMutation,
  useUpdateGroupMutation,
  useDeleteGroupMutation,
  useUpdateGroupStatusMutation,
  useDeleteDiscountMutation,
} = groupApi;
