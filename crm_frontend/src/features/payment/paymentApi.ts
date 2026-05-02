// src/services/paymentsApi.ts
import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import type {
  PaymentsResponse,
  CostsResponse,
  CostsFilters,
  CreateCostRequest,
  CreateCostResponse,
  PaymentCostCategoriesResponse,
  CreatePaymentCostCategoryRequest,
  CreatePaymentCostCategoryResponse,
} from "@/features/payment/payment.types";
import type { YearlyFinanceData } from "@/lib/types";
import type { StudentProps } from "../student/studentApi";
import { groupApi } from "../group/groupApi";
import { studentApi } from "../student/studentApi";


interface UpdatePaymentCostRequest {
  id: number;
  name?: string;
  branchId: number;
  status?: boolean; // Assuming you want to toggle status
}
export const paymentsApi = createApi({
  reducerPath: "paymentsApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: [
    "Payments",
    "Debtors",
    "PaymentMethods",
    "Costs",
    "PaymentCostCategories",
    "Debts",
    "PaymentStats",
    "YearlyFinances",
    "Students",
    "Plans",
    "Subscription",
    "Groups",
  ],
  endpoints: (builder) => ({
    // UPDATED: getPayments query with all filters from API documentation
    // In src/services/paymentsApi.ts - update the getPayments query
    getPayments: builder.query<
      PaymentsResponse,
      {
        branchId: number;
        dateFrom?: string;
        dateTo?: string;
        recipient?: string;
        paymentMethodId?: number;
        adminId?: number;
        monthId?: number;
        groupId?: number;
        courseId?: number;
        paymentCostId?: number;
        teacherId?: number; // ADDED: Missing teacherId filter
        page?: number;
        limit?: number;
      }
    >({
      query: ({
        branchId,
        dateFrom,
        dateTo,
        recipient,
        paymentMethodId,
        adminId,
        monthId,
        groupId,
        courseId,
        paymentCostId,
        teacherId, // ADDED
        page,
        limit,
      }) => {
        const params: Record<string, string> = {};

        // Date range filters
        if (dateFrom && dateFrom.trim() !== "") params.dateFrom = dateFrom;
        if (dateTo && dateTo.trim() !== "") params.dateTo = dateTo;

        // Search filter - student name or phone number
        if (recipient && recipient.trim().length > 0) {
          params.recipient = recipient.trim();
        }

        // ID-based filters
        if (paymentMethodId)
          params.paymentMethodId = paymentMethodId.toString();
        if (adminId) params.adminId = adminId.toString();
        if (monthId) params.monthId = monthId.toString();
        if (groupId) params.groupId = groupId.toString();
        if (courseId) params.courseId = courseId.toString();
        if (teacherId) params.teacherId = teacherId.toString(); // ADDED
        if (paymentCostId) params.paymentCostId = paymentCostId.toString();

        // Pagination parameters
        if (page) params.page = page.toString();
        if (limit) params.limit = limit.toString();

        return {
          url: `/payments/${branchId}`,
          method: "GET",
          params: Object.keys(params).length ? params : undefined,
        };
      },
      providesTags: ["Payments"],
    }),
    getPaymentHistory: builder.query<
      any,
      {
        branchId: number;
        studentId?: number;
        paymentId?: number;
        groupId?: number;
        action?: string;
        page?: number;
        limit?: number;
      }
    >({
      query: ({ branchId, studentId, paymentId, groupId, action, page, limit }) => {
        const params: Record<string, string> = {};
        if (studentId) params.studentId = studentId.toString();
        if (paymentId) params.paymentId = paymentId.toString();
        if (groupId) params.groupId = groupId.toString();
        if (action && action !== "--") params.action = action;
        if (page) params.page = page.toString();
        if (limit) params.limit = limit.toString();

        return {
          url: `/payments/history/${branchId}`,
          method: "GET",
          params: Object.keys(params).length ? params : undefined,
        };
      },
      providesTags: ["Payments"],
    }),
    // All other endpoints remain unchanged
    getStudentsBySearch: builder.query<
      {
        success: boolean;
        data: Array<{
          id: number;
          fullname: string;
          photo: string | null;
          groups: Array<{ id: number; name: string }>;
        }>;
      },
      {
        branchId: number;
        search: string;
      }
    >({
      query: ({ branchId, search }) => {
        return {
          url: `/payments/student/search/${branchId}`,
          method: "GET",
          params: {
            search,
          },
        };
      },
      providesTags: ["Students"],
    }),
    getGroupsByStudentId: builder.query<
      {
        success: boolean;
        data: any;
      },
      number // studentId
    >({
      query: (studentId) => {
        return {
          url: `/groups/student-group/${studentId}`,
          method: "GET",
        };
      },
      providesTags: ["Groups"],
    }),
    getSubscription: builder.query<
      {
        success: boolean;
        data: {
          id: number;
          startDate: string;
          endDate: string;
          planType: string;
          status: string;
          // ... other fields from your subscription API
        };
      },
      { centerId: number }
    >({
      query: ({ centerId }) => {
        return {
          url: `/plans/subscription/${centerId}`,
          method: "GET",
        };
      },
      providesTags: ["Subscription"],
    }),
    // In src/services/paymentsApi.ts - update the getDebtors query
    getDebtors: builder.query<
      any,
      {
        branchId: number;
        groupId?: number;
        search?: string;
        debtFrom?: number;
        debtTo?: number;
        dateFrom?: string;
        dateTo?: string;
        page?: number; // ADDED: page parameter
        limit?: number; // ADDED: limit parameter
        studentStatus?: string; // ADDED: studentStatus parameter
      }
    >({
      query: ({
        branchId,
        groupId,
        search,
        debtFrom,
        debtTo,
        dateFrom,
        dateTo,
        page, // ADDED
        limit, // ADDED
        studentStatus, // ADDED
      }) => {
        const params: Record<string, string> = {};
        if (groupId) params.groupId = groupId.toString();
        if (search && search.trim().length > 0) params.search = search;
        if (debtFrom) params.debtFrom = debtFrom.toString();
        if (debtTo) params.debtTo = debtTo.toString();
        if (dateFrom) params.dateFrom = dateFrom;
        if (dateTo) params.dateTo = dateTo;

        // Pagination parameters
        if (page) params.page = page.toString();
        if (limit) params.limit = limit.toString();
        if (studentStatus) params.studentStatus = studentStatus;

        return {
          url: `/payments/debts/${branchId}`,
          method: "GET",
          params: Object.keys(params).length ? params : undefined,
        };
      },
      transformResponse: (response: any) => {
        // Handle variations in response format
        if (response && response.data && Array.isArray(response.data.data)) {
          return {
            data: response.data.data,
            total: response.data.total ?? response.data.totalItems ?? response.data.data.length,
            intervalDebt: response.data.intervalDebt,
          };
        }
        if (response && Array.isArray(response.data)) {
          return {
            data: response.data,
            total: response.total ?? response.totalItems ?? response.data.length,
            intervalDebt: response.intervalDebt,
          };
        }
        if (response && Array.isArray(response)) {
          return {
            data: response,
            total: response.length,
          };
        }
        return { data: [], total: 0 };
      },
      providesTags: ["Debtors"],
    }),

    // getStudentsByBranch: builder.query<
    //   any,
    //   {
    //     branchId: number;
    //     phone?: string;
    //     birthdate?: string;
    //     createdAt?: string;
    //     groupId?: number;
    //     status: string;
    //     limit?: number;
    //     page?: number;
    //   }
    // >({
    //   query: (params) => {
    //     const { branchId, ...queryParams } = params;
    //     return {
    //       url: `/students/all/${branchId}`,
    //       method: "GET",
    //       params: queryParams,
    //     };
    //   },
    //   providesTags: ["Payments"],
    // }),

    getPaymentsByMonth: builder.query<
      any,
      {
        branchId: number;
        studentId: number;
        groupId: number;
        monthId: number;
        year: number; // Yil majburiy
      }
    >({
      query: ({ branchId, studentId, groupId, monthId, year }) => {
        return {
          url: `/payments/month/${branchId}`,
          method: "GET",
          params: {
            studentId,
            groupId,
            monthId,
            year,
          },
        };
      },
      providesTags: ["Payments"],
    }),
    addComment: builder.mutation<
      any,
      {
        branchId: number;
        text: string;
        paymentId?: number;
        studentId?: number;
        studentGroupId?: number;
        costId?: number;
      }
    >({
      query: ({ branchId, ...body }) => {
        // Remove 0 or null/undefined values from payload to avoid 400 Bad Request
        const cleanBody = Object.fromEntries(
          Object.entries(body).filter(([_, v]) => v)
        );
        return {
          url: `/comments/${branchId}`,
          method: "POST",
          data: cleanBody,
        };
      },
      invalidatesTags: ["Payments", "Debtors"], // Assuming you have a "Payments" tag
    }),
    getYearlyFinances: builder.query<
      YearlyFinanceData[],
      {
        branchId: number;
        year: number;
      }
    >({
      query: ({ branchId, year }) => {
        return {
          url: `/payments/YearlyFinances/${branchId}`,
          method: "GET",
          params: {
            year,
          },
        };
      },
      providesTags: ["YearlyFinances"],
      // Cache for 5 minutes
    }),
    getPlansByMonth: builder.query<
      any,
      { monthId: number; centerId?: number; promocode?: string }
    >({
      query: ({ monthId, centerId, promocode }) => {
        const params = new URLSearchParams();
        if (centerId) {
          params.append("centerId", centerId.toString());
        }
        if (promocode) {
          params.append("promocode", promocode);
        }

        const queryString = params.toString();
        const url = queryString
          ? `/plans/all/${monthId}?${queryString}`
          : `/plans/all/${monthId}`;

        return {
          url,
          method: "GET",
        };
      },
      providesTags: ["Plans"],
    }),
    createCheckout: builder.mutation<
      any,
      {
        centerId: any;
        planId: number;
        price: string;
        startDate: string;
        endDate: string;
      }
    >({
      query: (body) => ({
        url: `/payment/checkout`,
        method: "POST",
        data: body,
      }),
    }),
    getMonths: builder.query<any, void>({
      query: () => {
        return {
          url: `/payments/month/all`,
          method: "GET",
        };
      },
      providesTags: ["Payments"],
    }),

    getPaymentMethods: builder.query<any, { branchId: number }>({
      query: ({ branchId }) => {
        return {
          url: `/payment-method/all/${branchId}`,
          method: "GET",
        };
      },
      providesTags: ["PaymentMethods"],
    }),

    createPayment: builder.mutation<
      any,
      {
        branchId: number;
        studentId: number;
        groupId: number;
        monthId: number;
        amount: number;
        paymentDate: string;
        paymentTypeId: number;
        description: string;
      }
    >({
      query: (paymentData) => {
        return {
          url: `/payments/student`,
          method: "POST",
          data: paymentData,
        };
      },
      invalidatesTags: ["Payments", "Debtors", "Debts", "PaymentStats"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(groupApi.util.invalidateTags(["Group"]));
          dispatch(studentApi.util.invalidateTags(["StudentPayment"]));
        } catch (error) {
          console.error("Invalidate Group tag error:", error);
        }
      },
    }),

    createPaymentMethod: builder.mutation<
      any,
      { name: string; branchId: number }
    >({
      query: (data) => {
        return {
          url: `/payment-method`,
          method: "POST",
          data,
        };
      },
      invalidatesTags: ["PaymentMethods"],
    }),

    // In your paymentApi.ts, add or update the updatePaymentMethod mutation:
    toggleMethod: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/payment-method/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["PaymentMethods"],
    }),
    deletePaymentMethod: builder.mutation<any, { id: number }>({
      query: ({ id }) => {
        return {
          url: `/payment-method/${id}`,
          method: "DELETE",
        };
      },
      invalidatesTags: ["PaymentMethods"],
    }),

    getCosts: builder.query<CostsResponse, CostsFilters>({
      query: ({
        branchId,
        dateFrom,
        dateTo,
        recipient,
        adminId,
        paymentMethodId,
        paymentCostId, // CHANGED: from paymentCostId to paymentCost
      }) => {
        const params: Record<string, string> = {};
        if (dateFrom) params.dateFrom = dateFrom;
        if (dateTo) params.dateTo = dateTo;
        if (recipient && recipient.trim().length > 0)
          params.recipient = recipient;
        if (adminId) params.adminId = adminId.toString();
        if (paymentMethodId)
          params.paymentMethodId = paymentMethodId.toString();
        if (paymentCostId) params.paymentCostId = paymentCostId.toString(); // CHANGED: from paymentCostId to paymentCost

        return {
          url: `/costs/${branchId}`,
          method: "GET",
          params: Object.keys(params).length ? params : undefined,
        };
      },
      providesTags: ["Costs"],
    }),

    createCost: builder.mutation<CreateCostResponse, CreateCostRequest>({
      query: (costData) => {
        return {
          url: `/costs`,
          method: "POST",
          data: costData,
        };
      },
      invalidatesTags: ["Costs"],
    }),

    getPaymentCostCategories: builder.query<
      PaymentCostCategoriesResponse,
      { branchId: number }
    >({
      query: ({ branchId }) => {
        return {
          url: `/payment-cost/all/${branchId}`,
          method: "GET",
        };
      },
      providesTags: ["PaymentCostCategories"],
    }),

    createPaymentCostCategory: builder.mutation<
      CreatePaymentCostCategoryResponse,
      CreatePaymentCostCategoryRequest
    >({
      query: (categoryData) => {
        return {
          url: `/payment-cost`,
          method: "POST",
          data: categoryData,
        };
      },
      invalidatesTags: ["PaymentCostCategories"],
    }),
    // Update your paymentsApi.ts with these two mutations:

    updatePaymentMethod: builder.mutation<
      any,
      {
        id: number;
        name: string;
        branchId: number;
      }
    >({
      query: ({ id, name, branchId }) => {
        return {
          url: `/payment-method/${id}`,
          method: "PUT",
          data: { name, branchId },
        };
      },
      invalidatesTags: ["PaymentMethods"],
    }),

    togglePaymentMethodStatus: builder.mutation<
      any,
      {
        id: number;
      }
    >({
      query: ({ id }) => {
        return {
          url: `/payment-method/${id}`,
          method: "PATCH",
        };
      },
      invalidatesTags: ["PaymentMethods"],
    }),
    getTotalCostByBranch: builder.query<any, { branchId: number }>({
      query: ({ branchId }) => ({
        url: `/costs/total-cost/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Costs"],
    }),

    // Debt endpoints
    getTotalDebtsByBranch: builder.query<any, { branchId: number }>({
      query: ({ branchId }) => ({
        url: `/payments/total-debts/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Debts"],
    }),
    getThisMonthStudentPaymentStats: builder.query<
      {
        success: boolean;
        totalStudents: number;
        totalMustPayStudents: number;
        totalPaidStudents: number;
        remainingStudents: number;
      },
      { branchId: number }
    >({
      query: ({ branchId }) => ({
        url: `/payments/ThisMonthStudentPaymentStats/${branchId}`,
        method: "GET",
      }),
      providesTags: ["PaymentStats"],
    }),
    getStudentById: builder.query<
      { success: boolean; data: StudentProps },
      { id: number; branchId: number }
    >({
      query: ({ id, branchId }) => ({
        url: `/students/single/${id}?branchId=${branchId}`,
        method: "GET",
      }),
      providesTags: ["Students"],
    }),
    // Get monthly payment amounts
    getThisMonthPayments: builder.query<
      {
        success: boolean;
        totalMustPay: number;
        totalPaid: number;
        remaining: number;
      },
      { branchId: number }
    >({
      query: ({ branchId }) => ({
        url: `/payments/ThisMonthPayments/${branchId}`,
        method: "GET",
      }),
      providesTags: ["PaymentStats"],
    }),
    getTotalPayments: builder.query<any, { branchId: number }>({
      query: ({ branchId }) => ({
        url: `/payments/total-profit/${branchId}`,
        method: "GET",
      }),
      providesTags: ["Payments"],
    }),
    // Add this mutation to your existing builder
    deletePayment: builder.mutation<
      { success: boolean; message: string },
      { id: number; branchId: number; description: string }
    >({
      query: ({ id, branchId, description }) => ({
        url: `/payments/${id}`,
        method: "DELETE",
        params: { branchId },
        data: { description },
      }),
      invalidatesTags: ["Payments", "Debtors", "Debts", "PaymentStats"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(groupApi.util.invalidateTags(["Group"]));
          dispatch(studentApi.util.invalidateTags(["StudentPayment"]));
        } catch (error) {
          console.error("Invalidate Group tag error:", error);
        }
      },
    }),
    adjustDebt: builder.mutation<
      { success: boolean; message: string; data: any },
      {
        branchId: number;
        studentId: number;
        groupId: number;
        monthId: number;
        year: number;
        amount: number;
        type: "DECREASE" | "INCREASE";
        description?: string;
      }
    >({
      query: (data) => ({
        url: `/payments/adjust-debt`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Payments", "Debtors", "Debts", "PaymentStats"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(groupApi.util.invalidateTags(["Group"]));
          dispatch(studentApi.util.invalidateTags(["StudentPayment"]));
        } catch (error) {
          console.error("Invalidate Group tag error:", error);
        }
      },
    }),
    updatePayment: builder.mutation<
      { success: boolean; message: string; data: any },
      { id: number; branchId: number; amount: number; description?: string }
    >({
      query: ({ id, branchId, amount, description }) => ({
        url: `/payments/${id}`,
        method: "PUT",
        data: { branchId, amount, description },
      }),
      invalidatesTags: ["Payments", "Debtors", "Debts", "PaymentStats"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(groupApi.util.invalidateTags(["Group"]));
          dispatch(studentApi.util.invalidateTags(["StudentPayment"]));
        } catch (error) {
          console.error("Invalidate Group tag error:", error);
        }
      },
    }),
    updatePaymentEndDate: builder.mutation<
      { success: boolean; message: string; data: any },
      { branchId: number; studentId: number; groupId: number; paymentEndDate: string }
    >({
      query: (data) => ({
        url: `/payments/payment-end-date`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["Payments", "Debtors", "Debts", "PaymentStats"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(groupApi.util.invalidateTags(["Group"]));
          dispatch(studentApi.util.invalidateTags(["StudentPayment"]));
        } catch (error) {
          console.error("Invalidate Group tag error:", error);
        }
      },
    }),
    createCommitment: builder.mutation<
      any,
      {
        branchId: number;
        debtorId: number;
        date: string;
        comment: string;
      }
    >({
      query: (data) => ({
        url: `/payments/commit`, // Adjust endpoint if needed
        method: "POST",
        data,
      }),
      invalidatesTags: ["Debtors"],
    }),
    // Don't forget to remove or update the old toggleMethod endpoint if it exists
  }),
});

export const {
  useGetPaymentsQuery,
  useGetPaymentHistoryQuery,
  useGetDebtorsQuery,
  // useGetStudentsByBranchQuery,
  useGetPaymentsByMonthQuery,
  useGetMonthsQuery,
  useGetPaymentMethodsQuery,
  useGetPaymentCostCategoriesQuery,
  useGetTotalCostByBranchQuery,
  useGetTotalDebtsByBranchQuery,
  useGetStudentByIdQuery,
  useGetGroupsByStudentIdQuery,
  useGetCostsQuery,
  useGetTotalPaymentsQuery,
  useGetThisMonthPaymentsQuery,
  useGetStudentsBySearchQuery,
  useGetThisMonthStudentPaymentStatsQuery,
  useGetYearlyFinancesQuery,
  useGetPlansByMonthQuery,
  useGetSubscriptionQuery,
  useCreateCostMutation,
  useCreatePaymentMutation,
  useTogglePaymentMethodStatusMutation,
  useCreatePaymentCostCategoryMutation,
  useCreatePaymentMethodMutation,
  useUpdatePaymentMethodMutation,
  useDeletePaymentMethodMutation,
  useCreateCheckoutMutation,
  useDeletePaymentMutation,
  useUpdatePaymentMutation,
  useAdjustDebtMutation,
  useUpdatePaymentEndDateMutation,
  useAddCommentMutation,
  useCreateCommitmentMutation,
} = paymentsApi;
