import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import type {
  CreateProductCategoryRequest,
  ProductCategoriesResponse,
  ProductCategoryResponse,
  UpdateProductCategoryRequest,
} from "./gift-category.types";

// 🔹 API
export const productCategoryApi = createApi({
  reducerPath: "productCategoryApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["ProductCategory"],

  endpoints: (builder) => ({
    // ✅ Get all categories - handle 404 as empty
    getAllProductCategories: builder.query<ProductCategoriesResponse, void>({
      query: () => ({
        url: "/product-category",
        method: "GET",
      }),
      providesTags: ["ProductCategory"],
      transformErrorResponse: (response: any) => {
        // If 404, treat as empty categories - don't show error
        if (response?.status === 404) {
          return null; // This makes isError false
        }
        return response;
      },
    }),

    // ✅ Create new category
    createProductCategory: builder.mutation<
      ProductCategoryResponse,
      CreateProductCategoryRequest
    >({
      query: (body) => ({
        url: "/product-category",
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["ProductCategory"],
    }),

    // ✅ Update existing category (PUT)
    updateProductCategory: builder.mutation<
      ProductCategoryResponse,
      { id: number; body: UpdateProductCategoryRequest }
    >({
      query: ({ id, body }) => ({
        url: `/product-category/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["ProductCategory"],
    }),

    patchProductCategory: builder.mutation<ProductCategoryResponse, number>({
      query: (id) => ({
        url: `/product-category/${id}`,
        method: "PATCH",
      }),
      invalidatesTags: ["ProductCategory"],
    }),
  }),
});

// 🔹 Hooks export
export const {
  useGetAllProductCategoriesQuery,
  useCreateProductCategoryMutation,
  useUpdateProductCategoryMutation,
  usePatchProductCategoryMutation,
} = productCategoryApi;
