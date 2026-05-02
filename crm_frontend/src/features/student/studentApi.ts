import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import { createApi } from "@reduxjs/toolkit/query/react";
import { coinsApi } from "../coin-category/coinApi";
import { paymentsApi } from "../payment/paymentApi";
import type { CoinCategory } from "../coin-category/coin.types";
import type {
  AttendanceCoinData,
  GroupCoinAttendanceParams,
  StudentPaymentData,
  StudentPaymentParams,
} from "./student.types";

export interface StudentProps {
  name: string;
  id: string;
  fullname: string;
  email: string;
  phone: string;
  motherPhone: string;
  fatherPhone: string;
  comment: string;
  photo: string;
  gender: string;
  birthdate: string;
  status: string;
  coinSum?: number;
  branchId: number;
  createdAt: string;
  updatedAt: string;
  password?: string;
  otherDetails?: any;
  discount_percent?: string;
  user: {
    name: string;
  };
  groups?: { id: string; name: string; status: string }[];
}



export interface StudentHistoryProps {
  id?: string;
  fullname: string;
  status:string;
  reason:string;
  by:string;
  date:string;
}

export interface StudentsResponse {
  success: boolean;
  data: StudentProps[];
  pagination: {
    total: number;
    totalPages: number;
  };
}

export interface StudentCoin {
  id: string;
  count: number;
  createdAt: string;
  student: any | null;
  coinCategory: CoinCategory;
}

export interface StudentCoinsResponse {
  success: boolean;
  data: StudentCoin[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const studentApi = createApi({
  reducerPath: "studentApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: [
    "Students",
    "SchoolStudents",
    "StudentAttendance",
    "Group",
    "StudentPayment",
    "ArchivedGroups",
    "Coins",
  ],
  endpoints: (builder) => ({
    // 🧩 Get all students  STATUS  ACTIVE | INACTIVE
    getAllStudents: builder.query<
      StudentsResponse,
      {
        page?: number;
        limit?: number;
        phone?: string;
        birthdate?: string;
        groupId?: number;
        search?: string; // Add search parameter
        status?: string;
        fullnameSort?: string;
        coinSort?: string;
      }
    >({
      query: ({
        page,
        limit,
        phone,
        birthdate,
        groupId,
        search,
        status = "ACTIVE",
        fullnameSort,
        coinSort,
      }) => {
        const params: Record<string, string> = {
          status: status,
        };

        // Pagination parameters
        if (page) params.page = page.toString();
        if (limit) params.limit = limit.toString();

        // Filter parameters
        if (phone) params.phone = phone;
        if (birthdate) params.birthdate = birthdate;
        if (groupId) params.groupId = groupId.toString();
        if (search) params.search = search;
        if (fullnameSort && fullnameSort !== "default") params.fullnameSort = fullnameSort;
        if (coinSort && coinSort !== "default") params.coinSort = coinSort;

        return {
          url: `/students`,
          method: "GET",
          params: Object.keys(params).length ? params : undefined,
        };
      },
      transformResponse: (response: any) => ({
        success: response?.success ?? true,
        data: (response?.data || []).map((student: any) => ({
          ...student,
          fullname: `${student.first_name || ""} ${student.last_name || ""}`.trim(),
          birthdate: student.birth_date,
          createdAt: student.created_at,
        })),
        pagination: {
          total: response?.data?.length || 0,
          totalPages: 1,
        },
      }),
      providesTags: ["Students"],
    }),

    // 🧩 Get student by ID
    getStudentById: builder.query<
      { success: boolean; data: StudentProps },
      { id: number }
    >({
      query: ({ id }) => ({
        url: `/students/single/${id}`,
        method: "GET",
      }),
      providesTags: ["Students"],
    }),

    // 🧩 Create new student
    createStudent: builder.mutation<any, FormData>({
      query: (body) => ({
        url: "/students",
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Students"],
    }),

    // students/freeze/1213?branchId=1212 POST (CENTER uchun)
    freezStudent: builder.mutation({
      query: ({ id, groupId, startDate, endDate, reasonId }) => ({
        url: `/students/freeze/${id}`,
        method: "POST",
        params: { groupId },
        data: {
          startDate,
          endDate,
          reasonId,
        },
      }),
      invalidatesTags: ["Students", "SchoolStudents", "Coins", "Group"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(coinsApi.util.invalidateTags(["Coins"]));
        } catch { }
      },
    }),

    // students/class-student/freeze/{id} PATCH (SCHOOL uchun)
    freezSchoolStudent: builder.mutation({
      query: ({ id, classId, startDate, endDate, reasonId }) => ({
        url: `/students/class-student/freeze/${id}`,
        method: "PATCH",
        data: {
          classId: Math.floor(Number(classId)),
          startDate,
          endDate,
          reasonId: Math.floor(Number(reasonId)),
        },
      }),
      invalidatesTags: ["Students", "SchoolStudents", "Coins", "Group"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(coinsApi.util.invalidateTags(["Coins"]));
        } catch { }
      },
    }),
    unfreezStudent: builder.mutation({
      query: ({ studentId, groupId }) => ({
        url: `/students/activate/${studentId}`,
        method: "POST",
        data: {
          groupId: Math.floor(Number(groupId || 0)),
        },
      }),
      invalidatesTags: ["Students", "Group", "Coins"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(coinsApi.util.invalidateTags(["Coins"]));
        } catch { }
      },
    }),

    // students/school-student/activate/{id}?branchId={branchId} POST (SCHOOL uchun)
    unfreezeSchoolStudent: builder.mutation({
      query: ({ studentId, classId }) => ({
        url: `/students/school-student/activate/${studentId}`,
        method: "POST",
        data: {
          classId: Math.floor(Number(classId)),
        },
      }),
      invalidatesTags: ["Students", "SchoolStudents", "Group", "Coins"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(coinsApi.util.invalidateTags(["Coins"]));
        } catch { }
      },
    }),
    // 🧩 Update student
    updateStudent: builder.mutation<
      any,
      { id: number; body: Partial<StudentProps> }
    >({
      query: ({ id, body }) => ({
        url: `/students/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["Students", "Coins", "Group"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(coinsApi.util.invalidateTags(["Coins"]));
        } catch { }
      },
    }),

    // 🧩 Delete student (O'quv markazi uchun)
    deleteStudent: builder.mutation<any, string>({
      query: (id) => ({
        url: `/students/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Students", "SchoolStudents", "Coins"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(coinsApi.util.invalidateTags(["Coins"]));
        } catch { }
      },
    }),

    // 🧩 Delete school student (Maktab uchun)
    deleteSchoolStudent: builder.mutation<any, number>({
      query: (id) => ({
        url: `/students/school-student/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["SchoolStudents", "Students", "Coins"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(coinsApi.util.invalidateTags(["Coins"]));
        } catch { }
      },
    }),
    leaveStudent: builder.mutation({
      query: ({ studentId, groupId, data }) => ({
        url: `/students/leave/${studentId}/${groupId}`,
        method: "POST",
        data: {
          ...data,
          groupId: Math.floor(Number(groupId || data?.groupId)),
          reasonId: Math.floor(Number(data?.reasonId)),
        },
      }),
      invalidatesTags: ["Students", "Coins", "Group"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(coinsApi.util.invalidateTags(["Coins"]));
        } catch { }
      },
    }),

    // students/schoole-student/leave/{id} POST (SCHOOL uchun)
    leaveSchoolStudent: builder.mutation({
      query: ({ studentId, classId, reasonId }) => ({
        url: `/students/schoole-student/leave/${studentId}`,
        method: "POST",
        data: {
          classId: Math.floor(Number(classId)),
          reasonId: Math.floor(Number(reasonId)),
        },
      }),
      invalidatesTags: ["Students", "SchoolStudents", "Coins", "Group"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(coinsApi.util.invalidateTags(["Coins"]));
        } catch { }
      },
    }),

    getArchivedStudents: builder.query<
      StudentsResponse,
      { page?: number; limit?: number }
    >({
      query: ({ page = 1, limit = 10 }) => ({
        url: `/students/arxive-history?page=${page}&limit=${limit}`,
        method: "GET",
      }),
      providesTags: ["Students"],
    }),

    // 🟢 GET student coins ("RECEIVED" | "SPENT")
    getStudentCoins: builder.query<
      StudentCoinsResponse,
      { id: number; type: "RECEIVED" | "SPENT" | "PLUS" | "MINUS"; branchId: number; page?: number; limit?: number }
    >({
      query: ({ id, type, branchId, page, limit }) => ({
        url: `/students/coins/${id}`,
        method: "GET",
        params: { type, branchId, page, limit },
      }),
      providesTags: ["Students"],
    }),

    // 🔹 Coin summary
    getStudentCoinSummary: builder.query<
      {
        success: boolean;
        data: { givenCoins: number; receivedCoins: number; spentCoins: number };
      },
      { id: number; branchId: number }
    >({
      query: ({ id, branchId }) => ({
        url: `/students/coin-summary/${id}?branchId=${branchId}`,
        method: "GET",
      }),
      providesTags: ["Students"],
    }),

    // get Student by groupId
    getStudentsByGroup: builder.query<
      StudentsResponse,
      { groupId: number; branchId: number }
    >({
      query: ({ groupId, branchId }) => ({
        url: `/students/${groupId}?branchId=${branchId}`,
        method: "GET",
      }),
      providesTags: ["Students"],
    }),

    // changeStudentsStatus  students/status/1
    updateStudentsStatus: builder.mutation<any, number>({
      query: (id) => ({
        url: `/students/status/${id}`,
        method: "PATCH",
      }),
      invalidatesTags: ["Students", "Coins", "Group"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(coinsApi.util.invalidateTags(["Coins"]));
        } catch { }
      },
    }),

    // students/excel-upload POST FORM DATA
    uploadExcel: builder.mutation<any, FormData>({
      query: (body) => ({
        url: `/students/excel-upload`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Students"],
    }),

    // ----------------------------- SCHOOL BO'YICHA O'QUVCHILAR ----------------------------- //
    // students/school-student/1 BRANCH ID with pagination
    getSchoolStudents: builder.query<
      any,
      {
        branchId: number;
        page?: number;
        limit?: number;
        search?: string;
        phone?: string;
        birthdate?: string;
        groupId?: number;
        fullnameSort?: string;
        classNumberSort?: string;
        coinSort?: string;
      }
    >({
      query: ({ branchId, page, limit, search, phone, birthdate, groupId, fullnameSort, classNumberSort, coinSort }) => {
        const params: Record<string, string> = {};
        if (page) params.page = page.toString();
        if (limit) params.limit = limit.toString();
        if (search) params.search = search;
        if (phone) params.phone = phone;
        if (birthdate) params.birthdate = birthdate;
        if (groupId) params.classId = groupId.toString();
        if (fullnameSort && fullnameSort !== "default") params.fullnameSort = fullnameSort;
        if (classNumberSort && classNumberSort !== "default") params.classNumberSort = classNumberSort;
        if (coinSort && coinSort !== "default") params.coinSort = coinSort;

        return {
          url: `/students/school-student/${branchId}`,
          method: "GET",
          params: Object.keys(params).length ? params : undefined,
        };
      },
      providesTags: ["SchoolStudents"],
    }),

    // students/class/1?classNumber=8&classLatter=A
    getSchoolStudentsByClass: builder.query<
      any,
      { branchId: number; classNumber: number; classLatter: string }
    >({
      query: ({ branchId, classNumber, classLatter }) => ({
        url: `/students/class/${branchId}?classNumber=${classNumber}&classLatter=${classLatter}`,
        method: "GET",
      }),
      providesTags: ["SchoolStudents"],
    }),
    getArchivedGroupsStudent: builder.query<any, { studentId: number }>({
      query: ({ studentId }) => ({
        url: `/students/arxive`,
        method: "GET",
      }),
      providesTags: ["ArchivedGroups"],
    }),
    // create school student students/school-student
    createSchoolStudent: builder.mutation<any, FormData>({
      query: (body) => ({
        url: `/students/school-student`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["SchoolStudents"],
    }),
    createDiscount: builder.mutation<any, { branchId: number; body: any }>({
      query: ({ branchId, body }) => ({
        url: `/students/discount/${branchId}`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["StudentPayment"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(paymentsApi.util.invalidateTags(["Payments"]));
          // Also invalidate groupApi's Discounts tag if needed
          // but usually it's better to keep tag naming consistent or use manual dispatch
          dispatch({ type: "groupApi/invalidateTags", payload: ["Discounts"] });
        } catch { }
      },
    }),
    // students/school-student/12
    updateSchoolStudent: builder.mutation<any, { id: number; body: FormData }>({
      query: ({ id, body }) => ({
        url: `/students/school-student/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["SchoolStudents"],
    }),

    // 🟢 Upload students via Excel
    uploadSchoolStudentsExcel: builder.mutation<
      any,
      { classId: number; branchId: number; file: File }
    >({
      query: ({ classId, branchId, file }) => {
        const formData = new FormData();
        formData.append("classId", classId.toString());
        formData.append("branchId", branchId.toString());
        formData.append("file", file);

        return {
          url: `/students/school/excel-upload`,
          method: "POST",
          data: formData,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        };
      },
      invalidatesTags: ["Students", "SchoolStudents"],
    }),

    // GET students/school-student/one/1
    getSchoolStudentById: builder.query<any, number>({
      query: (id) => ({
        url: `/students/school-student/one/${id}`,
        method: "GET",
      }),
      providesTags: ["SchoolStudents"],
    }),

    getGroupCoinAttendance: builder.query<
      AttendanceCoinData,
      GroupCoinAttendanceParams
    >({
      query: ({ branchId, studentId, groupId, month }) => {
        const params: Record<string, string | number> = {
          studentId,
          groupId,
        };

        if (month) {
          params.month = month;
        }

        return {
          url: `/students/group-coin-attendance/${branchId}`,
          method: "GET",
          params,
        };
      },
      providesTags: ["StudentAttendance"],
    }),

    getStudentPaymentMonthly: builder.query<
      StudentPaymentData,
      StudentPaymentParams
    >({
      query: ({ branchId, studentId, groupId }) => {
        const params: Record<string, string | number> = {};

        if (branchId) {
          params.branchId = branchId;
        }

        if (studentId) {
          params.studentId = studentId;
        }

        if (groupId) {
          params.groupId = groupId;
        }

        return {
          url: "/students/getStudentPaymentMonthly",
          method: "GET",
          params,
        };
      },
      providesTags: ["StudentPayment"],
    }),

    // students/school-student-arxive/10?search=dilshod&classId=1
    getSchoolStudentArchive: builder.query<
      any,
      {
        branchId: number;
        page?: number;
        limit?: number;
        search?: string;
        classId?: number;
      }
    >({
      query: ({ branchId, page, limit, search, classId }) => {
        const params: Record<string, string> = {};

        if (page) params.page = page.toString();
        if (limit) params.limit = limit.toString();
        if (search) params.search = search;
        if (classId) params.classId = classId.toString();

        return {
          url: `/students/school-student-arxive/${branchId}`,
          method: "GET",
          params: Object.keys(params).length ? params : undefined,
        };
      },
      providesTags: ["SchoolStudents"],
    }),

    // students/coin-summarySchool-student/5?branchId=4
    getSchoolStudentCoinSummary: builder.query<
      any,
      { branchId: number; studentId: number }
    >({
      query: ({ branchId, studentId }) => ({
        url: `/students/coin-summarySchool-student/${studentId}?branchId=${branchId}`,
        method: "GET",
      }),
      providesTags: ["SchoolStudents"],
    }),
    // students/school-student/status/52 PATCH
    changeSchoolStudentStatus: builder.mutation<any, { id: number; status: string }>({
      query: ({ id, status }) => ({
        url: `/students/schoole-student/status/${id}?status=${status}`,
        method: "PATCH",
      }),
      invalidatesTags: ["SchoolStudents", "Students"],
    }),

    // GET students/school-student/single/{id}?branchId={branchId}
    getSchoolStudentSingle: builder.query<
      any,
      { id: number; branchId: number }
    >({
      query: ({ id, branchId }) => ({
        url: `/students/school-student/single/${id}`,
        method: "GET",
        params: { branchId },
      }),
      providesTags: ["SchoolStudents"],
    }),

    // GET /students/history?branchId={branchId}
    getCenterStudentHistory: builder.query<any, { branchId: number, page: number, limit: number }>({
      query: ({ branchId, page, limit }) => ({
        url: `/students/history?branchId=${branchId}&page=${page}&limit=${limit}`,
        method: "GET",
      }),
      providesTags: ["Students"],
    }),

    // GET /students/history/{studentId}?branchId={branchId}
    getStudentHistorySingle: builder.query<any, { id: number; branchId: number; page?: number; limit?: number }>({
      query: ({ id, branchId, page, limit }) => ({
        url: `/students/history/${id}`,
        method: "GET",
        params: { branchId, page, limit },
      }),
      providesTags: ["Students"],
    }),

    // ---- SCHOOL O'QUVCHILAR TARIXI ----
    // GET /students/schoolStudent/history?branchId={branchId}&page={page}&limit={limit}
    getSchoolStudentHistory: builder.query<any, { branchId: number; page: number; limit: number }>({
      query: ({ branchId, page, limit }) => ({
        url: `/students/schoolStudent/history?branchId=${branchId}&page=${page}&limit=${limit}`,
        method: "GET",
      }),
      providesTags: ["SchoolStudents"],
    }),

    // GET /students/schoolStudent/history/{id}?branchId={branchId}
    getSchoolStudentHistorySingle: builder.query<any, { id: number; branchId: number }>({
      query: ({ id, branchId }) => ({
        url: `/students/schoolStudent/history/${id}`,
        method: "GET",
        params: { branchId },
      }),
      providesTags: ["SchoolStudents"],
    }),

    // POST /students/activateFromProbation/{studentId}
    activateFromProbation: builder.mutation<
      { success: boolean; message: string },
      { studentId: number; branchId: number; groupId: number; paymentStartDate: string }
    >({
      query: ({ studentId, branchId, groupId, paymentStartDate }) => ({
        url: `/students/activateFromProbation/${studentId}`,
        method: "POST",
        data: { branchId, groupId, paymentStartDate },
      }),
      invalidatesTags: ["Students", "Group"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(coinsApi.util.invalidateTags(["Coins"]));
        } catch { }
      },
    }),

  }),
});

export const {
  useGetAllStudentsQuery,
  useGetStudentByIdQuery,
  useCreateStudentMutation,
  useFreezStudentMutation,
  useFreezSchoolStudentMutation,
  useUnfreezStudentMutation,
  useUnfreezeSchoolStudentMutation,
  useLeaveStudentMutation,
  useLeaveSchoolStudentMutation,
  useUpdateStudentMutation,
  useDeleteStudentMutation,
  useGetArchivedStudentsQuery,
  useGetStudentCoinsQuery,
  useGetStudentCoinSummaryQuery,
  useGetStudentPaymentMonthlyQuery,
  useLazyGetStudentPaymentMonthlyQuery,
  useGetArchivedGroupsStudentQuery,
  useGetStudentsByGroupQuery,
  useUpdateStudentsStatusMutation,
  useCreateDiscountMutation,
  useGetGroupCoinAttendanceQuery,
  useUploadExcelMutation,
  useGetCenterStudentHistoryQuery,
  useGetStudentHistorySingleQuery,
  // ----------------------------- SCHOOL BO'YICHA O'QUVCHILAR ----------------------------- //
  useGetSchoolStudentsQuery,
  useGetSchoolStudentsByClassQuery,
  useCreateSchoolStudentMutation,
  useUpdateSchoolStudentMutation,
  useUploadSchoolStudentsExcelMutation,
  useGetSchoolStudentByIdQuery,
  useDeleteSchoolStudentMutation,
  useGetSchoolStudentCoinSummaryQuery,
  useGetSchoolStudentArchiveQuery,
  useChangeSchoolStudentStatusMutation,
  useGetSchoolStudentSingleQuery,
  useGetSchoolStudentHistoryQuery,
  useGetSchoolStudentHistorySingleQuery,
  useActivateFromProbationMutation,
} = studentApi;
