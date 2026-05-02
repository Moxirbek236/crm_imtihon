import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import type { CourseCategoriesResponse, CourseCategoryResponse, CreateCourseCategoryRequest, UpdateCourseCategoryRequest } from "./course-category.types";

// 🔹 API
export const courseCategoryApi = createApi({
  reducerPath: "courseCategoryApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["CourseCategory"],
  endpoints: (builder) => ({
    // ✅ 1. Get all by branchId
    getAllCourseCategories: builder.query<CourseCategoriesResponse, number>({
      query: (branchId) => ({
        url: `/course-category/all/${branchId}`,
        method: "GET",
      }),
      providesTags: ["CourseCategory"],
    }),

    // ✅ 2. Create new category
    createCourseCategory: builder.mutation<
      CourseCategoryResponse,
      CreateCourseCategoryRequest
    >({
      query: (body) => ({
        url: `/course-category`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["CourseCategory"],
    }),

    // ✅ 3. Update category by ID
    updateCourseCategory: builder.mutation<
      CourseCategoryResponse,
      { id: number; body: UpdateCourseCategoryRequest }
    >({
      query: ({ id, body }) => ({
        url: `/course-category/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "CourseCategory", id },
        "CourseCategory",
      ],
    }),

    // ✅ 4. Delete category
    deleteCourseCategory: builder.mutation<{ success: boolean }, number>({
      query: (id) => ({
        url: `/course-category/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "CourseCategory", id },
        "CourseCategory",
      ],
    }),
  }),
});

export const {
  useGetAllCourseCategoriesQuery,
  useCreateCourseCategoryMutation,
  useUpdateCourseCategoryMutation,
  useDeleteCourseCategoryMutation,
} = courseCategoryApi;
