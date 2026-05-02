import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";
import { createApi } from "@reduxjs/toolkit/query/react";

export interface BotUser {
    botLoginId: number;
    chatId: string;
    telegramUsername: string;
    role: string;
    user: {
        id: number;
        fullname: string;
        photo: string | null;
        phone?: string;
        email?: string;
    };
}

export interface BotSearchResponse {
    success: boolean;
    data: BotUser[];
}

export const botApi = createApi({
    reducerPath: "botApi",
    baseQuery: axiosBaseQuery(),
    tagTypes: ["BotUsers"],
    endpoints: (builder) => ({
        // 🔍 Search bot users
        searchBotUsers: builder.query<
            BotSearchResponse,
            { branchId: number; role?: string; search?: string }
        >({
            query: ({ branchId, role = "STUDENT", search }) => ({
                url: `/bot/search/${branchId}`,
                method: "GET",
                params: { role, search },
            }),
            providesTags: ["BotUsers"],
        }),

        // 📩 Send message via bot
        sendMessageBot: builder.mutation<
            any,
            { branchId: number; role: string; ids: number[]; text: string }
        >({
            query: ({ branchId, role, ids, text }) => ({
                url: `/bot/send/${branchId}`,
                method: "POST",
                data: {
                    ids,
                    role: role?.toUpperCase() || "STUDENT",
                    text,
                },
            }),
        }),
    }),
});

export const { useSearchBotUsersQuery, useSendMessageBotMutation } = botApi;
