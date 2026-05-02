// 🔹 Attendance types
export interface AttendanceStudent {
  id: number;
  fullname: string;
  photo?: string;
  phone?: string;
  attendance?: {
    id: number;
    attendDate: string;
    title?: string;
    description?: string;
  }[];
}

export interface AttendanceDay {
  date: string; // masalan "2025-10-05"
  presentCount: number;
  absentCount: number;
}

export interface AttendanceResponse {
  success: boolean;
  data: AttendanceStudent[];
}

export interface AttendanceDaysResponse {
  days: any[];
  success: boolean;
  data: AttendanceDay[];
}

export interface CreateAttendanceRequest {
  studentId: number;
  groupId: number;
  attendDate: string;
  title: string;
  description?: string;
  branchId: number;
}