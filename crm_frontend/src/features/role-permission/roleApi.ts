import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import type {
  CreateRolePermissionRequest,
  UpdateRolePermissionRequest,
  RolePermissionResponse,
  RoleUserResponse,
} from "./role.types";

export const rolePermissionApi = createApi({
  reducerPath: "rolePermissionApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["RolePermission"],

  endpoints: (builder) => ({
    // --- GET: Filial bo‘yicha barcha rollarni olish ---
    getRolePermissionsByBranch: builder.query<RolePermissionResponse, void>({
      query: () => ({
        url: `/role-permissions/1`,
        method: "GET",
      }),
      providesTags: ["RolePermission"],
      transformResponse: (response: any) => ({
        success: response.success,
        data: response.data ?? [],
      }),
    }),

    // --- GET all Permission of user /role-permissions/admin-permission/1
    getAllPermissionOfUser: builder.query<any, void>({
      query: () => ({
        url: `/role-permissions/admin-permission/1`,
        method: "GET",
      }),
      providesTags: ["RolePermission"],
      transformResponse: (response: any) => ({
        success: response.success,
        data: response.data ?? [],
      }),
    }),

    // role-permissions/single/1?role=ADMIN getUsersByRole
    getUsersByRole: builder.query<
      RoleUserResponse,
      { role: string }
    >({
      query: ({ role }) => ({
        url: `/role-permissions/single/1?role=${role}`,
        method: "GET",
      }),
      providesTags: ["RolePermission"],
      transformResponse: (response: any) => ({
        success: response.success,
        data: response.data ?? [],
      }),
    }),

    // --- GET: ID va branchId orqali bitta rolni olish ---
    getRolePermissionById: builder.query<
      RolePermissionResponse,
      { id: number }
    >({
      query: ({ id }) => ({
        url: `/role-permissions/single/${id}`,
        method: "GET",
        params: { branchId: 1 },
      }),
      providesTags: ["RolePermission"],
      transformResponse: (response: any) => ({
        success: response.success,
        data: response.data,
      }),
    }),

    // --- GET: Creator (faqat SUPERADMIN) uchun markaz bo‘yicha rollarni olish ---
    getRolePermissionsByCenter: builder.query<RolePermissionResponse, number>({
      query: (centerId) => ({
        url: `/role-permissions/creator/${centerId}`,
        method: "GET",
      }),
      providesTags: ["RolePermission"],
      transformResponse: (response: any) => ({
        success: response.success,
        data: response.data ?? [],
      }),
    }),

    // --- POST: Yangi rol yaratish ---
    createRolePermission: builder.mutation<
      { branchId: number; status: boolean; message: string }[],
      CreateRolePermissionRequest
    >({
      query: (body) => ({
        url: `/role-permissions`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["RolePermission"],
    }),

    // --- PUT: Rolni yangilash ---
    updateRolePermission: builder.mutation<
      RolePermissionResponse,
      { id: number; body: UpdateRolePermissionRequest }
    >({
      query: ({ id, body }) => ({
        url: `/role-permissions/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["RolePermission"],
    }),

    // --- DELETE: Rolni o‘chirish ---
    deleteRolePermission: builder.mutation<RolePermissionResponse, number>({
      query: (id) => ({
        url: `/role-permissions/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["RolePermission"],
    }),

    // role-permissions/single-role/1?roleName=KASSIR GET
    getSingleRoleByRoleName: builder.query< any, { branchId: number; roleName: string }>(
      {
        query: ({ branchId, roleName }) => ({
          url: `/role-permissions/single-role/${branchId}?roleName=${roleName}`,
          method: "GET",
        }),
        providesTags: ["RolePermission"],
      }
    ),
  }),
});

export const {
  useGetRolePermissionsByBranchQuery,
  useGetRolePermissionByIdQuery,
  useGetAllPermissionOfUserQuery,
  useGetUsersByRoleQuery,
  useGetRolePermissionsByCenterQuery,
  useCreateRolePermissionMutation,
  useUpdateRolePermissionMutation,
  useDeleteRolePermissionMutation,
  useGetSingleRoleByRoleNameQuery,
} = rolePermissionApi;
