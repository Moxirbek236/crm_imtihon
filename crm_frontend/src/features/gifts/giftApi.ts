import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import type {
  CreateProductRequest,
  ProductDetailsResponse2,
  ProductPurchasedResponse,
  ProductsResponse,
  PurchasedProductResponse,
} from "./gift.types";

type GetPurchasedProductsParams = {
  branchId: number;
  search?: string;
  page?: number;
  limit?: number;
};

export interface UpdateProductRequest extends Partial<CreateProductRequest> { }

export const productApi = createApi({
  reducerPath: "productApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Product"],

  endpoints: (builder) => ({
    // 🔹 Get all products - O'qituvchi va Talaba sovg'alari
    getAllProducts: builder.query<
      ProductsResponse,
      {
        role: "CREATOR" | "ADMIN" | "TEACHER" | "STUDENT" | "SCHOOL_STUDENT";
        status: "ACTIVE" | "INACTIVE" | "ALL";
        categoryId?: number | undefined;
        branchId?: number;
        search?: string;
      }
    >({
      query: ({ role, status, categoryId, branchId, search }) => {
        // branchId ni Number sifatida ishlatamiz
        const numBranchId = branchId !== undefined ? Number(branchId) : undefined;

        // URL'ni yig'amiz - branchId majburiy
        let url = `/product/${role}?status=${status}`;

        if (numBranchId !== undefined && !isNaN(numBranchId)) {
          url += `&branchId=${numBranchId}`;
        }

        if (categoryId !== undefined && categoryId !== null) {
          url += `&categoryId=${categoryId}`;
        }

        if (search !== undefined && search.trim() !== "") {
          url += `&search=${encodeURIComponent(search.trim())}`;
        }

        return {
          url,
          method: "GET",
        };
      },
      providesTags: ["Product"],
      keepUnusedDataFor: 300, // 5 daqiqa cache
    }),

    // 🔹 Purchased products
    getPurchasedProducts: builder.query<any, GetPurchasedProductsParams>({
      query: ({ branchId, search, page, limit }) => ({
        url: `/product/purchased/${branchId}`,
        method: "GET",
        params: {
          search,
          page,
          limit,
        },
      }),
      providesTags: ["Product"],
      keepUnusedDataFor: 180,
    }),

    // 🔹 Single product by ID
    getProductById: builder.query<ProductDetailsResponse2, number>({
      query: (id) => ({
        url: `/product/one/${id}`,
        method: "GET",
      }),
      providesTags: ["Product"],
    }),

    // 🔹 Pending product by ID
    getPendingProduct: builder.query<any, number>({
      query: (id) => ({
        url: `/product/pending/${id}`,
        method: "GET",
      }),
      providesTags: ["Product"],
    }),

    // 🔹 Canceled product by ID
    getCanceledProduct: builder.query<ProductDetailsResponse2, number>({
      query: (id) => ({
        url: `/product/canceled/${id}`,
        method: "GET",
      }),
      providesTags: ["Product"],
    }),

    // product/purchased/one/1?role=TEACHER
    getPurchasedProduct: builder.query<
      PurchasedProductResponse,
      { id: number; role: string; page?: number; limit?: number }
    >({
      query: ({ id, role, page, limit }) => {
        const params: any = { role };
        if (page) params.page = page;
        if (limit) params.limit = limit;

        return {
          url: `/product/purchased/one/${id}`,
          method: "GET",
          params,
        };
      },
      providesTags: ["Product"],
    }),

    // 🔹 Create product
    createProduct: builder.mutation<ProductsResponse, FormData>({
      query: (formData) => ({
        url: `/product`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["Product"],
    }),

    // 🔹 Update product
    updateProduct: builder.mutation<
      ProductsResponse,
      { id: number; body: FormData }
    >({
      query: ({ id, body }) => ({
        url: `/product/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["Product"],
    }),

    // 🔹 Delete product (permanent - only for archived)
    deleteProduct: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `/product/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Product"],
    }),

    // 🔸 Toggle product status (PATCH - archive / restore)
    toggleProductStatus: builder.mutation<{ success: boolean; message: string }, number>({
      query: (id) => ({
        url: `/product/status/${id}`,
        method: "PATCH",
      }),
      invalidatesTags: ["Product"],
    }),

    submitStatusProduct: builder.mutation<
      { success: boolean; message: string },
      { status: "SUBMITTED" | "REJECTED"; purchaseId: number; branchId: number }
    >({
      query: ({ status, purchaseId, branchId }) => ({
        url: `/product/submit?status=${status}`,
        method: "PATCH",
        data: { purchaseId, branchId },
      }),
      invalidatesTags: ["Product"],
    }),

    // APP apies
    purchaseProduct: builder.mutation<
      { message: string },
      { productId: number; branchId: number }
    >({
      query: (body) => ({
        url: "/product/purchase",
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Product"],
    }),

    // product/my/purchased/1
    getMyPurchasedProduct: builder.query<any, { branchId: number; search?: string; page?: number; limit?: number }>({
      query: ({ branchId, search, page, limit }) => {
        let url = `/product/my/purchased/${branchId}`;
        const params: string[] = [];

        if (search && search.trim()) {
          params.push(`search=${encodeURIComponent(search.trim())}`);
        }
        if (page) {
          params.push(`page=${page}`);
        }
        if (limit) {
          params.push(`limit=${limit}`);
        }

        if (params.length > 0) {
          url += `?${params.join("&")}`;
        }

        return {
          url,
          method: "GET",
        };
      },
      providesTags: ["Product"],
    }),

    // /product/student/{branchId} - O'quv markaz o'quvchilari uchun (Student app)
    getStudentProduct: builder.query<
      any,
      {
        branchId: number;
        categoryId?: number | undefined;
        search?: string;
      }
    >({
      query: ({ branchId, categoryId, search }) => {
        const numBranchId = Number(branchId);
        let url = `/product/student/${numBranchId}`;
        const params: string[] = [];

        if (categoryId !== undefined && categoryId !== null) {
          params.push(`categoryId=${categoryId}`);
        }
        if (search && search.trim()) {
          params.push(`search=${encodeURIComponent(search.trim())}`);
        }

        if (params.length > 0) {
          url += `?${params.join('&')}`;
        }

        return {
          url,
          method: "GET",
        };
      },
      providesTags: ["Product"],
      keepUnusedDataFor: 300,
    }),

    // /product/STUDENT?status=ACTIVE&branchId={id} - O'qituvchilar uchun (Teacher app)
    getStudentProductForTeacher: builder.query<
      any,
      {
        branchId: number;
        categoryId?: number | undefined;
        search?: string;
        studentRole?: string;
      }
    >({
      query: ({ branchId, categoryId, search, studentRole = "STUDENT" }) => {
        const numBranchId = Number(branchId);
        let url = `/product/${studentRole}?status=ACTIVE&branchId=${numBranchId}`;
        if (categoryId !== undefined && categoryId !== null) {
          url += `&categoryId=${categoryId}`;
        }
        if (search) {
          url += `&search=${encodeURIComponent(search)}`;
        }
        return {
          url,
          method: "GET",
        };
      },
      providesTags: ["Product"],
      keepUnusedDataFor: 300,
    }),

    // /product/TEACHER?status=ACTIVE&branchId=3
    getTeacherProduct: builder.query<
      any,
      {
        branchId: number;
        categoryId?: number | undefined;
        search?: string;
      }
    >({
      query: ({ branchId, categoryId, search }) => {
        const numBranchId = Number(branchId);
        let url = `/product/TEACHER?status=ACTIVE&branchId=${numBranchId}`;
        if (categoryId !== undefined && categoryId !== null) {
          url += `&categoryId=${categoryId}`;
        }
        if (search) {
          url += `&search=${encodeURIComponent(search)}`;
        }
        return {
          url,
          method: "GET",
        };
      },
      providesTags: ["Product"],
      keepUnusedDataFor: 300,
    }),

    // /product/unarchive/3
    unarchiveProduct: builder.mutation<
      { message: string },
      { id: number; body: { price: number; amount: number; roles: string[] } }
    >({
      query: ({ id, body }) => ({
        url: `/product/unarchive/${id}`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Product"],
    }),
  }),
});

export const {
  useGetAllProductsQuery,
  useGetProductByIdQuery,
  useGetPurchasedProductsQuery,
  useGetPendingProductQuery,
  useGetCanceledProductQuery,
  useGetPurchasedProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useSubmitStatusProductMutation,

  usePurchaseProductMutation,
  useGetMyPurchasedProductQuery,

  useGetStudentProductQuery,
  useGetStudentProductForTeacherQuery,
  useGetTeacherProductQuery,
  useUnarchiveProductMutation,
  useToggleProductStatusMutation,
} = productApi;
