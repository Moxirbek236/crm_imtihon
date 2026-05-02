import { baseUrl } from "@/lib/constants";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
interface LoginRequest {
  identifier: string; // login yoki email
  password: string;
}

interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  role?: string;
  branchId?: number;
}

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: fetchBaseQuery({
    baseUrl: baseUrl,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("accessToken");
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: {
          phone: credentials.identifier,
          password: credentials.password,
        },
      }),
    }),
  }),
});

export const { useLoginMutation } = authApi;
