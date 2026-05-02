import axios from "axios";
import type { BaseQueryFn } from "@reduxjs/toolkit/query";
import { baseUrl } from "../constants";

// Retry helper function
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function retryRequest<T>(
  fn: () => Promise<T>,
  retries: number = 2,
  delay: number = 1000
): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const isRetryable =
      error?.code === "ECONNABORTED" ||
      error?.code === "ERR_NETWORK" ||
      error?.response?.status >= 500;

    if (retries > 0 && isRetryable) {
      await sleep(delay);
      return retryRequest(fn, retries - 1, delay * 1.5);
    }
    throw error;
  }
}

export const axiosBaseQuery =
  (): BaseQueryFn<
    {
      url: string;
      method?: "GET" | "POST" | "PATCH" | "DELETE" | "PUT";
      data?: unknown;
      body?: unknown;
      params?: unknown;
      headers?: Record<string, string>;
      responseType?: "json" | "blob";
    },
    unknown,
    unknown
  > =>
    async ({
      url,
      method = "GET",
      data,
      body,
      params,
      headers,
      responseType = "json",
    }) => {
      try {
        const token = localStorage.getItem("accessToken");
        const requestData = (data || body) as any;

        // Automatically inject branchId: 1 for single-branch model
        const updatedParams = {
          ...(params as object),
          branchId: 1,
        };

        let updatedData = requestData;
        if (requestData && typeof requestData === "object" && !(requestData instanceof FormData)) {
          updatedData = {
            ...requestData,
            branchId: 1,
          };
        }

        const makeRequest = () =>
          axios({
            url: baseUrl + url,
            method,
            data: updatedData,
            params: updatedParams,
            responseType,
            timeout: 15000,
            headers: {
              ...headers,
              Authorization: token ? `Bearer ${token}` : "",
              ...(requestData instanceof FormData
                ? {}
                : { "Content-Type": "application/json" }),
            },
          });

        // GET so'rovlar uchun retry, POST/PATCH/DELETE uchun yo'q (dublikat oldini olish)
        const response =
          method === "GET"
            ? await retryRequest(makeRequest, 2, 1000)
            : await makeRequest();

        return { data: response.data };
      } catch (error: any) {
        const status = error?.response?.status;
        const errorCode = error?.code;

        // Network error yoki timeout
        if (errorCode === "ECONNABORTED" || errorCode === "ERR_NETWORK") {
          console.warn("Network error:", errorCode);
          return {
            error: {
              message: "Serverga ulanib bo'lmadi. Internet aloqangizni tekshiring.",
              code: errorCode,
            },
          };
        }

        // 401 holatida login-loop bo'lmasligi uchun profile bootstrap so'rovini majburan logout qilmaymiz
        if (status === 401) {
          const isProfileBootstrapRequest = url.includes("/users/profile");
          const isLoginRoute =
            typeof window !== "undefined" && window.location.pathname === "/login";

          if (!isProfileBootstrapRequest && !isLoginRoute) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            window.location.href = "/login";
          }
        }

        // 429 - Too Many Requests
        if (status === 429) {
          return {
            error: {
              message: "Juda ko'p so'rov yuborildi. Biroz kuting.",
              code: "TOO_MANY_REQUESTS",
            },
          };
        }

        return { error: error.response?.data || error.message };
      }
    };
