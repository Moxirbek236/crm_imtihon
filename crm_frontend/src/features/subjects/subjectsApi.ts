import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import type { get } from "http";

// ===================
// TYPES
// ===================

export interface SubjectTeacher {
  id: number;
  fullname: string;
}

export interface SubjectClassItem {
  id: number;
  name: string;
  teachers: SubjectTeacher[];
}

export interface SubjectAllItem {
  id: number;
  name: string;
  color: string;
  description: string;
  classes: number[];
}

export interface CreateSubjectBody {
  name: string;
  classes: { class: number; count: number }[];
  color: string;
  description: string;
  branchId: number[];
}

export interface UpdateSubjectBody {
  name: string;
  classes: { class: number; count: number }[];
  color: string;
  description: string;
  branchId: number[];
}

// ===================
// API
// ===================

export const subjectApi = createApi({
  reducerPath: "subjectApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Subject"],
  endpoints: (builder) => ({
    
    // 🔹 GET /subject/class/{branchId}?classNumber=1
    getSubjectsByClass: builder.query<
      any,
      { branchId: number; classNumber: number }
    >({
      query: ({ branchId, classNumber }) => ({
        url: `/subject/class/${branchId}?classNumber=${classNumber}`,
        method: "GET",
      }),
      providesTags: ["Subject"],
    }),

    // 🔹 GET /subject/all/{branchId}
    getAllSubjects: builder.query<any, number>({
      query: (branchId) => ({
        url: `/subject/all/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Subject"],
    }),

    // 🔹 GET /subject/{id}
    getSubjectById: builder.query<any, { id: number; subjectId: number }>({
      query: ({ id, subjectId }) => ({
        url: `/subject/one/${id}?subjectId=${subjectId}`,
        method: "GET",
      }),
      providesTags: ["Subject"],
    }),

    // 🔹 POST /subject  (create)
    createSubject: builder.mutation<any, any>({
      query: (body) => ({
        url: `/subject`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Subject"],
    }),

    // 🔹 PUT /subject/{id}
    updateSubject: builder.mutation<
      any,
      { id: number; body: UpdateSubjectBody }
    >({
      query: ({ id, body }) => ({
        url: `/subject/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["Subject"],
    }),

    // 🔹 DELETE /subject/{id}
    deleteSubject: builder.mutation<{ success: boolean; message: string }, number>(
      {
        query: (id) => ({
          url: `/subject/${id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["Subject"],
      }
    ),

    // subject/arxive/1 
    getArchivedSubjects: builder.query<any, number>({
      query: (branchId) => ({
        url: `/subject/arxive/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Subject"],
    }),

    // subject/togle-status/1
    toggleSubjectStatus: builder.mutation<any, number>({
      query: (id) => ({
        url: `/subject/togle-status/${id}`,
        method: "PATCH",
      }),
      invalidatesTags: ["Subject"],
    }),
  }),
});

export const {
  useGetSubjectsByClassQuery,
  useGetAllSubjectsQuery,
  useGetSubjectByIdQuery,
  useCreateSubjectMutation,
  useUpdateSubjectMutation,
  useDeleteSubjectMutation,

  useGetArchivedSubjectsQuery,
  useToggleSubjectStatusMutation
} = subjectApi;
