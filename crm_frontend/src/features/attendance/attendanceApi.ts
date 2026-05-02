// attendanceApi.ts

import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";

export const attendanceApi = createApi({
  reducerPath: "attendanceApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Attendance", "SchoolAttendance"],
  keepUnusedDataFor: 180, // 3 daqiqa cache (attendance tez o'zgaradi)
  endpoints: (builder) => ({
    // ======================
    //   OLD ENDPOINTS
    // ======================

    getGroupStudentsAttendance: builder.query<
      any,
      { groupId: number; month: string }
    >({
      query: ({ groupId, month }) => ({
        url: `/attendance/group/students/${groupId}?month=${month}`,
        method: "GET",
      }),
      providesTags: ["Attendance"],
    }),

    getAttendanceDays: builder.query<any, { groupId: number; month: string }>({
      query: ({ groupId, month }) => ({
        url: `/attendance/days/${groupId}?month=${month}`,
        method: "GET",
      }),
      providesTags: ["Attendance"],
    }),

    createAttendance: builder.mutation<
      { success: boolean; message: string },
      any
    >({
      query: (body) => ({
        url: `/attendance`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Attendance"],
    }),

    // 🔹 Ommaviy davomat belgilash - /attendance/many
    createBulkAttendance: builder.mutation<
      { success: boolean; message: string },
      {
        students: { studentId: number; isPresent: boolean }[];
        groupId: number;
        attendDate: string;
        branchId: number;
        title?: string;
        description?: string;
      }
    >({
      query: (body) => ({
        url: `/attendance/many`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Attendance"],
    }),

    // 🔹 Davomatni o'chirish (DELETE)
    deleteAttendance: builder.mutation<
      { success: boolean; message: string },
      { branchId: number; attendanceId: number }
    >({
      query: ({ branchId, attendanceId }) => ({
        url: `/attendance/${branchId}?attendanceId=${attendanceId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Attendance"],
    }),

    // attendance/student/4?month=2025-12
    getStudentAttendance: builder.query<
      any,
      { groupId: number; month: string }
    >({
      query: ({ groupId, month }) => ({
        url: `/attendance/student/${groupId}?month=${month}`,
        method: "GET",
      }),
      providesTags: ["Attendance"],
    }),

    // ======================
    //   SCHOOL ATTENDANCE
    // ======================

    // GET /attendance/school-class/{branchId}
    getSchoolAttendance: builder.query<any, number>({
      query: (branchId) => ({
        url: `/attendance/school-class/${branchId}`,
        method: "GET",
      }),
      providesTags: ["SchoolAttendance"],
    }),

    // GET /attendance/class-subjects/{branchId}?classNumber=5&classLatter=A
    getClassSubjects: builder.query<
      any,
      { branchId: number; classNumber: number; classLatter: string }
    >({
      query: ({ branchId, classNumber, classLatter }) => ({
        url: `/attendance/class-subjects/${branchId}?classNumber=${classNumber}&classLatter=${classLatter}`,
        method: "GET",
      }),
      providesTags: ["SchoolAttendance"],
    }),

    // ============================================================
    // ⭐️ YANGI — School Attendance Days by Subject (Siz so‘ragan)
    // GET /school-attendance/days/subject/{branchId}?month=…&className=…
    // ============================================================

    // GET /school-attendance/days/subject/{branchId}?date=...&className=...
    getSchoolAttendanceDaysBySubject: builder.query<
      any,
      { branchId: number; date: string; className: string }
    >({
      query: ({ branchId, date, className }) => ({
        url: `/school-attendance/days/subject/${branchId}?date=${date}&className=${className}`,
        method: "GET",
      }),
      providesTags: ["SchoolAttendance"],
    }),

    // GET /school-attendance/{branchId}?date=...&classId=...
    getSchoolAttendanceList: builder.query<
      any,
      { branchId: number; date: string; classId: number }
    >({
      query: ({ branchId, date, classId }) => ({
        url: `/school-attendance/${branchId}?date=${date}&classId=${classId}`,
        method: "GET",
      }),
      providesTags: ["SchoolAttendance"],
    }),

    // POST /school-attendance
    createSchoolAttendance: builder.mutation<
      any,
      {
        studentId: number;
        subjectId: number;
        classId: number;
        lessonStart: number;
        attendDate: string; // YYYY-MM-DD
        branchId: number;
        isPresent: boolean;
      }
    >({
      query: (body) => ({
        url: `/school-attendance`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["SchoolAttendance"],
    }),

    // school-attendance/monthly-subject?branchId=4&subjectId=1&month=2025-12
    getSchoolAttendanceMonthlyBySubject: builder.query<
      any,
      { branchId: number; class: string; subjectId: number; month: string }
    >({
      query: ({ branchId, subjectId, month, class: className }) => ({
        url: `/school-attendance/monthly-subject?branchId=${branchId}&subjectId=${subjectId}&month=${month}&class=${className}`,
        method: "GET",
      }),
      providesTags: ["SchoolAttendance"],
    }),

    // school-attendance/class-students-attendance/4?classId=1&subjectId=1&month=2025-12
    getClassStudentsAttendance: builder.query<
      any,
      { branchId: number; classId: number; subjectId: number; month: string }
    >({
      query: ({ branchId, classId, subjectId, month }) => ({
        url: `/school-attendance/class-students-attendance/${branchId}?classId=${classId}&subjectId=${subjectId}&month=${month}`,
        method: "GET",
      }),
      providesTags: ["SchoolAttendance"],
    }),

    // GET /students/school-subject-attendance/{branchId}?classId=...&subjectId=...&studentId=...&month=...
    getSchoolStudentSubjectAttendance: builder.query<
      any,
      { branchId: number; classId: number; subjectId: number; studentId: number; month: string }
    >({
      query: ({ branchId, classId, subjectId, studentId, month }) => ({
        url: `/students/school-subject-attendance/${branchId}`,
        method: "GET",
        params: { branchId, classId, subjectId, studentId, month },
      }),
      providesTags: ["SchoolAttendance"],
    }),

    // DELETE /school-attendance/{branchId}?schoolAttendanceId=...
    deleteSchoolAttendance: builder.mutation<
      { success: boolean; message: string },
      { branchId: number; schoolAttendanceId: number }
    >({
      query: ({ branchId, schoolAttendanceId }) => ({
        url: `/school-attendance/${branchId}?schoolAttendanceId=${schoolAttendanceId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["SchoolAttendance"],
    }),

    // POST /school-attendance/many
    createBulkSchoolAttendance: builder.mutation<
      { success: boolean; message: string },
      {
        subjectId: number;
        classId: number;
        lessonStart: number;
        attendDate: string;
        branchId: number;
        students: { studentId: number; isPresent: boolean }[];
      }
    >({
      query: (body) => ({
        url: `/school-attendance/many`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["SchoolAttendance"],
    }),
  }),
});

export const {
  useGetGroupStudentsAttendanceQuery,
  useGetAttendanceDaysQuery,
  useCreateAttendanceMutation,
  useCreateBulkAttendanceMutation,
  useDeleteAttendanceMutation,
  useGetStudentAttendanceQuery,

  // School
  useGetSchoolAttendanceQuery,
  useGetClassSubjectsQuery,

  // ⭐ Yangi
  useGetSchoolAttendanceDaysBySubjectQuery,
  useGetSchoolAttendanceListQuery,
  useCreateSchoolAttendanceMutation,
  useGetSchoolAttendanceMonthlyBySubjectQuery,
  useGetClassStudentsAttendanceQuery,
  useGetSchoolStudentSubjectAttendanceQuery,
  useDeleteSchoolAttendanceMutation,
  useCreateBulkSchoolAttendanceMutation,
} = attendanceApi;
