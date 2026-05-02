import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import { createApi } from "@reduxjs/toolkit/query/react";
import type {
    LidResponse,
    CreateLidRequest,
    UpdateLidRequest,
    LidGroupsResponse,
    LidGroupWithSections,
    CreateLidGroupRequest,
    UpdateLidGroupRequest,
    LidGroupSectionsResponse,
    CreateLidGroupSectionRequest,
    LidFromsResponse,
    CreateLidFromRequest,
} from "./leads.types";

export const leadsApi = createApi({
    reducerPath: "leadsApi",
    baseQuery: axiosBaseQuery(),
    tagTypes: ["Lid", "LidGroup", "LidGroupSection", "LidFrom"],

    endpoints: (builder) => ({

        // ─── Lid (Lead) ─────────────────────────────────────────────────────

        // GET /lids/all/{branchId}?lidSectionId=
        getAllLids: builder.query<LidResponse, { lidSectionId: number }>({
            query: ({ lidSectionId }) => ({
                url: `/lids/all/1?lidSectionId=${lidSectionId}`,
                method: "GET",
            }),
            providesTags: ["Lid"],
        }),

        // POST /lids
        createLid: builder.mutation<any, CreateLidRequest>({
            query: (body) => ({
                url: `/lids`,
                method: "POST",
                data: { ...body, branchId: 1 },
            }),
            invalidatesTags: ["Lid"],
        }),

        // PATCH /lids/{id}
        updateLid: builder.mutation<any, UpdateLidRequest>({
            query: ({ id, ...body }) => ({
                url: `/lids/${id}`,
                method: "PATCH",
                data: body,
            }),
            invalidatesTags: ["Lid"],
        }),

        // DELETE /lids/{id}
        deleteLid: builder.mutation<any, { id: number }>({
            query: ({ id }) => ({
                url: `/lids/1?lidId=${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Lid"],
        }),

        // ─── Lid Group ───────────────────────────────────────────────────────

        // GET /lid-group/all/{branchId}
        getAllLidGroups: builder.query<LidGroupsResponse, void>({
            query: () => ({
                url: `/lid-group/all/1`,
                method: "GET",
            }),
            providesTags: ["LidGroup"],
        }),

        // GET /lid-group/{id}  → returns group with its sections
        getLidGroupById: builder.query<LidGroupWithSections, number>({
            query: (id) => ({
                url: `/lid-group/${id}`,
                method: "GET",
            }),
            providesTags: ["LidGroup", "LidGroupSection"],
        }),

        // POST /lid-group
        createLidGroup: builder.mutation<any, CreateLidGroupRequest>({
            query: (body) => ({
                url: `/lid-group`,
                method: "POST",
                data: body,
            }),
            invalidatesTags: ["LidGroup"],
        }),

        // PATCH /lid-group/{id}
        updateLidGroup: builder.mutation<any, UpdateLidGroupRequest>({
            query: ({ id, ...body }) => ({
                url: `/lid-group/${id}`,
                method: "PATCH",
                data: body,
            }),
            invalidatesTags: ["LidGroup"],
        }),

        // DELETE /lid-group/{id}
        deleteLidGroup: builder.mutation<any, number>({
            query: (id) => ({
                url: `/lid-group/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["LidGroup"],
        }),

        // ─── Lid Group Section ───────────────────────────────────────────────

        // GET /lid-group-section/all/{branchId}?lidGroupId=
        getAllLidGroupSections: builder.query<
            LidGroupSectionsResponse,
            { lidGroupId: number }
        >({
            query: ({ lidGroupId }) => ({
                url: `/lid-group-section/all/1?lidGroupId=${lidGroupId}`,
                method: "GET",
            }),
            providesTags: ["LidGroupSection"],
        }),

        // POST /lid-group-section
        createLidGroupSection: builder.mutation<any, CreateLidGroupSectionRequest>({
            query: (body) => ({
                url: `/lid-group-section`,
                method: "POST",
                data: body,
            }),
            invalidatesTags: ["LidGroupSection", "LidGroup"],
        }),

        // ─── Lid From (Source) ───────────────────────────────────────────────

        // GET /lid-from/all/{branchId}
        getAllLidFroms: builder.query<LidFromsResponse, number>({
            query: (branchId) => ({
                url: `/lid-from/all/${branchId}`,
                method: "GET",
            }),
            providesTags: ["LidFrom"],
        }),

        // POST /lid-from
        createLidFrom: builder.mutation<any, CreateLidFromRequest>({
            query: (body) => ({
                url: `/lid-from`,
                method: "POST",
                data: body,
            }),
            invalidatesTags: ["LidFrom"],
        }),
    }),
});

export const {
    useGetAllLidsQuery,
    useCreateLidMutation,
    useUpdateLidMutation,
    useDeleteLidMutation,
    useGetAllLidGroupsQuery,
    useGetLidGroupByIdQuery,
    useCreateLidGroupMutation,
    useUpdateLidGroupMutation,
    useDeleteLidGroupMutation,
    useGetAllLidGroupSectionsQuery,
    useCreateLidGroupSectionMutation,
    useGetAllLidFromsQuery,
    useCreateLidFromMutation,
} = leadsApi;