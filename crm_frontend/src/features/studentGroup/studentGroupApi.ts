import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { StudentGroupRequest } from "./studentGroup.types";
import { baseUrl } from "@/lib/constants";


export const studentGroupApi = createApi({
    reducerPath: "studentGroupApi",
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
    tagTypes: ["StudentGroup"],
    endpoints: (builder) => ({
        addStudentToGroup: builder.mutation<any, StudentGroupRequest>({
            query: (body) => ({
                url: "/student-group",
                method: "POST",
                body,
                headers: {
                    "Content-Type": "application/json",
                },
            }),
            invalidatesTags: ["StudentGroup"],
        }),
    }),
});

export const { useAddStudentToGroupMutation } = studentGroupApi;
