import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import type {
  Employee,
  EmployeeResponse,
  EmployeesResponse,
} from "./employees.types";

export const employeesApi = createApi({
  reducerPath: "employeesApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Employees"],

  endpoints: (builder) => ({
    // 🟢 GET all employees (by branch)
    getAllEmployees: builder.query<
      EmployeesResponse,
      { status?: string; page?: number; limit?: number }
    >({
      query: ({ status = "ACTIVE", page = 1, limit = 10 }) => ({
        url: `/users/all/1`,
        method: "GET",
        params: { status, page, limit },
      }),
      providesTags: ["Employees"],
    }),

    // 🟢 GET all archived employees (by branch)
    getAllArchivedEmployees: builder.query<
      EmployeesResponse,
      { page?: number; limit?: number }
    >({
      query: ({ page = 1, limit = 10 }) => ({
        url: `/users/all-arxive/1`,
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["Employees"],
    }),

    // // 🔵 GET current user profile
    // getProfile: builder.query<{ success: boolean; data: Employee }, void>({
    //   query: () => ({
    //     url: `/users/profile`,
    //     method: "GET",
    //   }),
    //   providesTags: ["Employees"],
    // }),

    // 🟡 CREATE employee (CREATOR role)
    createEmployee: builder.mutation<
      { success: boolean; message: string },
      FormData
    >({
      query: (formData) => ({
        url: `/users`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["Employees"],
    }),

    getEmployeeById: builder.query<EmployeeResponse, number>({
      query: (id) => ({
        url: `/users/one/${id}`,
        method: "GET",
      }),
      providesTags: ["Employees"],
    }),

    // Update the existing mutation to match your API
    updateEmployee: builder.mutation<
      { success: boolean; message: string },
      { id: number; formData: FormData }
    >({
      query: ({ id, formData }) => ({
        url: `/users/${id}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Employees", id },
        { type: "Employees" },
      ],
    }),

    // 🔵 GET employee coin summary
    getEmployeeCoinSummary: builder.query<
      {
        success: boolean;
        data: {
          id: number;
          name: string;
          coinSummary: {
            totalReceivedCoins: number;
            totalSpentCoins: number;
            totalGivenCoins: number;
            currentBalance: number;
          };
        };
      },
      number
    >({
      query: (id) => ({
        url: `/coins/one/user-coin/${id}`,
        method: "GET",
      }),
      providesTags: ["Employees"],
    }),

    // 🔴 DELETE employee
    deleteEmployee: builder.mutation<
      { success: boolean; message: string },
      { id: number; branchId: number }
    >({
      query: ({ id, branchId }) => ({
        url: `/users/${id}`,
        method: "DELETE",
        params: { branchId }, // Adds ?branchId=xxx
      }),
      invalidatesTags: ["Employees"],
    }),

    // 🟠 TOGGLE EMPLOYEE STATUS (Archive / Restore)
    toggleEmployeeStatus: builder.mutation<
      { success: boolean; message: string },
      number
    >({
      query: (id) => ({
        url: `/users/status-toggle/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["Employees"],
    }),
    // 🟢 GET all creators (SUPERADMIN only)
    getAllCreators: builder.query<{ success: boolean; data: Employee[] }, void>(
      {
        query: () => ({
          url: `/users/creator/main`,
          method: "GET",
        }),
        providesTags: ["Employees"],
      }
    ),

    // 🟡 CREATE creator (SUPERADMIN only)
    createCreator: builder.mutation<
      { success: boolean; message: string },
      FormData
    >({
      query: (formData) => ({
        url: `/users/creator`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["Employees"],
    }),
  }),
});

export const {
  useGetAllEmployeesQuery,
  useGetAllArchivedEmployeesQuery,
  //   useGetProfileQuery,
  useGetEmployeeByIdQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useGetEmployeeCoinSummaryQuery,
  useDeleteEmployeeMutation,
  useToggleEmployeeStatusMutation,
  useGetAllCreatorsQuery,
  useCreateCreatorMutation,
} = employeesApi;
