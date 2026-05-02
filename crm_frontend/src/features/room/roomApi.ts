import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  RoomsResponse,
  RoomResponse,
  CreateRoomRequest,
  UpdateRoomRequest,
} from "./room.types";
import { axiosBaseQuery } from "@/lib/api/axiosBaseQuery";

export const roomApi = createApi({
  reducerPath: "roomApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Room"],
  endpoints: (builder) => ({
    // 🔹 Get all rooms
    getAllRooms: builder.query<RoomResponse, void>({
      query: () => ({
        url: `/rooms/1`,
        method: "GET",
      }),
      providesTags: ["Rooms"],
    }),

    // 🔹 Get room by ID
    getRoomById: builder.query<RoomResponse, number>({
      query: (id) => ({
        url: `/rooms/${id}`,
        method: "GET"
      }),
      providesTags: ["Room"],
    }),

    // 🔹 Create room
    createRoom: builder.mutation<RoomResponse, CreateRoomRequest>({
      query: (body) => ({
        url: `/rooms`,
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["Room"],
    }),

    // 🔹 Update room
    updateRoom: builder.mutation<
      RoomResponse,
      { id: number; body: UpdateRoomRequest }
    >({
      query: ({ id, body }) => ({
        url: `/rooms/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: ["Room"],
    }),

    // 🔹 Delete room
    deleteRoom: builder.mutation<{ success: boolean; message: string }, number>({
      query: (id) => ({
        url: `/rooms/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Room"],
    }),

    // 🔹 Toggle room status (Archive/Restore)
    toggleRoomStatus: builder.mutation<{ success: boolean; message: string }, number>({
      query: (id) => ({
        url: `/rooms/status-toggle/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["Room"],
    }),

    // 🔹 Get all archived rooms
    getAllArchivedRooms: builder.query<RoomsResponse, number>({
      queryFn: () => ({
        data: { success: true, data: [] },
      }),
      providesTags: ["Room"],
    }),
  }),
});

export const {
  useGetAllRoomsQuery,
  useGetRoomByIdQuery,
  useCreateRoomMutation,
  useUpdateRoomMutation,
  useDeleteRoomMutation,
  useGetAllArchivedRoomsQuery,
  useToggleRoomStatusMutation,
} = roomApi;
