import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  CoursesResponse,
  CourseResponse,
  CreateCourseRequest,
  UpdateCourseRequest,
  CourseBranchesResponse,
} from "./course.types";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";

export const courseApi = createApi({
  reducerPath: "courseApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Course"],
  endpoints: (builder) => ({
    // 🔹 Get all courses
    getAllCourses: builder.query<CoursesResponse, void>({
      query: () => ({
        url: `/courses/1`,
        method: "GET",
      }),
      transformResponse: (response: any) => ({
        ...response,
        data: (response?.data || []).map((course: any) => ({
          ...course,
          durationMinut: course.duration_hours ? Number(course.duration_hours) * 60 : 0,
          durationMonths: course.duration_month,
          price: String(course.price ?? 0),
          color: course.color || "#7F56D9",
        })),
      }),
      providesTags: ["Course"],
    }),

    // 🔹 Get course by ID
    getCourseById: builder.query<CourseResponse, number>({
      query: (id) => ({
        url: `/course/${id}`,
        method: "GET",
      }),
      providesTags: ["Course"],
    }),

    getCourseBranches: builder.query<
      CourseBranchesResponse,
      { branchId: number; name: string }
    >({
      query: ({ branchId, name }) => ({
        url: `/course/branches/${branchId}?name=${name}`,
        method: "GET",
      }),
      providesTags: ["Course"],
    }),

    // 🔹 Create course
    createCourse: builder.mutation<CourseResponse, CreateCourseRequest>({
      query: (body) => ({
        url: `/courses`,
        method: "POST",
        data: {
          name: body.name,
          description: body.description || undefined,
          price: Number(body.price),
          duration_month: Number(body.durationMonths) || 1,
          duration_hours: Math.max(1, Math.round(Number(body.durationMinut || 60) / 60)),
          level: "beginner",
        },
      }),
      invalidatesTags: ["Course"],
    }),

    // 🔹 Update course
    updateCourse: builder.mutation<
      CourseResponse,
      { id: number; body: UpdateCourseRequest }
    >({
      query: ({ id, body }) => ({
        url: `/course/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["Course"],
    }),

    // 🔹 Delete course
    deleteCourse: builder.mutation<
      { success: boolean; message: string },
      number
    >({
      query: (id) => ({
        url: `/course/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Course"],
    }),
  }),
});

export const {
  useGetAllCoursesQuery,
  useGetCourseByIdQuery,
  useGetCourseBranchesQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
} = courseApi;
