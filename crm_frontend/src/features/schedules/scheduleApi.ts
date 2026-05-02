import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";

// =======================
// TYPES
// =======================

export interface ScheduleItem {
  id: number;
  lessonDay: string;
  lessonStart: number;
  subject: {
    id: number;
    name: string;
    color: string;
  };
  teacher: {
    id: number;
    fullname: string;
    photo: string | null;
  };
  room: {
    id: number;
    name: string;
  };
}

export interface ScheduleResponse {
  success: boolean;
  data: {
    schedule: ScheduleItem[];
  };
}

export interface TeacherBusyItem {
  id: number;
  branchId: number;
  classNumber: number;
  classLatter: string;
  lessonDay: string;
  lessonStart: number;
  subjectId: number;
  roomId: number;
  teacherId: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateScheduleBody {
  classNumber: number;
  classLatter: string;
  lessonDay: string;
  lessonStart: number;
  subjectId: number;
  roomId: number;
  teacherId: number;
  branchId: number;
}

// =======================
// API
// =======================

export const scheduleApi = createApi({
  reducerPath: "scheduleApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Schedule"],

  endpoints: (builder) => ({

    // =======================================================
    // 1️⃣ GET schedules by class
    // =======================================================
    getSchedules: builder.query<
      ScheduleResponse,
      { branchId: number; classNumber: number; classLatter: string }
    >({
      query: ({ branchId, classNumber, classLatter }) => ({
        url: `/schedules/${branchId}?classNumber=${classNumber}&classLatter=${classLatter}`,
        method: "GET",
      }),
      providesTags: ["Schedule"],
    }),

    // =======================================================
    // 2️⃣ GET teacher busy schedule
    // NOTE: backendda query param = techerId ! (typo)
    // =======================================================
    getTeacherBusy: builder.query<
      { success: boolean; data: TeacherBusyItem[] },
      { branchId: number; techerId: number }
    >({
      query: ({ branchId, techerId }) => ({
        url: `/schedules/teacher/busy/${branchId}?techerId=${techerId}`,
        method: "GET",
      }),
    }),

    // =======================================================
    // 3️⃣ POST create schedule
    // =======================================================
    // =======================================================
    // 3️⃣ POST create schedule
    // =======================================================
    createSchedule: builder.mutation<any, CreateScheduleBody[]>({
      query: (body) => ({
        url: `/schedules`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Schedule"],
    }),

    // =======================================================
    // 4️⃣ GET teacher OWN schedule (for dashboard/personal view)
    // =======================================================
    getTeacherOwnSchedule: builder.query<
      { success: boolean; data: any[] },
      { branchId: number }
    >({
      query: ({ branchId }) => ({
        url: `/schedules/for-teacher/busy/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Schedule"],
    }),

  }),
});

export const {
  useGetSchedulesQuery,
  useGetTeacherBusyQuery,
  useCreateScheduleMutation,
  useGetTeacherOwnScheduleQuery,
} = scheduleApi;
