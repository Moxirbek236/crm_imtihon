// 🔹 Room interface
export interface Room {
  id: number;
  name: string;
  capacity: number;
  branchId: number;
  updatedAt: string;
  createdAt: string;
}

// 🔹 Responses
export interface RoomsResponse {
  success: boolean;
  data: Room[];
  message?: string;
}

export interface RoomResponse {
  success: boolean;
  data: Room;
  message?: string;
}

// 🔹 Create/Update request
export interface CreateRoomRequest {
  name: string;
  capacity: number;
  branchId: number;
}

export interface UpdateRoomRequest {
  name?: string;
  capacity?: number;
  branchId?: number;
}
