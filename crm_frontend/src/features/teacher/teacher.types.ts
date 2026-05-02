import type { CoinCategory } from "../coin-category/coin.types";

export interface TeacherGroupMember {
  id: string; // uuid string
  photo: string;
  fullname: string;
  email: string;
  totalCoins: number;
  phone: string;
  birthdate: string;
  createdAt: string;
  patments?: number;
  user: {
    name: string;
    payments: any;
  };
}

interface TeacherGroup {
  id: number;
  name: string;
  courseName: string;
  startDate: string;
  endDate: string;
  startTime: string;
  durationMinut: number;
  days: number[];
  studentCount: number;
}

export interface TeacherGroupTableProps {
  groups: TeacherGroup[];
}

export interface TeacherGroups {
  id: number;
  name: string;
  studentCount: number;
}

export interface TeacherProps {
  id: number;
  photo: string;
  fullname: string;
  birthday: string;
  email: string;
  gender?: string | null;
  phone: string;
  groups: TeacherGroups[];
  addedPerson?: string;
  // optional fields
  coinSum?: number;
  status?: string;
  description?: string;
  createdAt?: string;
  user: {
    name: string;
  };
}

export interface ArchivedTeacherProps {
  id: number;
  photo: string;
  name: string;
  email: string;
  phone: string;
  groups: TeacherGroups[];
  createdAt?: string;
  history?: any[];
  coins?: number;
}

export interface TeacherDetailProps {
  id: number;
  photo: string;
  fullname: string;
  birthday: string;
  email: string;
  gender: string;
  phone: string;
  groups: TeacherGroups[];
}

export interface TeachersResponse {
  success: boolean;
  data: TeacherProps[];

  total: number;
  totalPages: number;
}

export interface ArchivedTeachersResponse {
  success: boolean;
  data: ArchivedTeacherProps[];
  total?: number;
  totalPages?: number;
}

export interface TeacherCoin {
  id: string;
  count: number;
  createdAt: string;
  student: any | null;
  coinCategory: CoinCategory;
}

export interface TeacherCoinsResponse {
  success: boolean;
  data: TeacherCoin[];
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

// For /api/v1/schedules/teacher/busy/{branchId}?techerId={teacherId}
export interface TeacherScheduleItem {
  id: number;
  branchId: number;
  classNumber: number;
  classLatter: string;
  lessonDay:
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY";
  lessonStart: number;
  subjectId: number;
  roomId: number;
  teacherId: number;
  status: "ACTIVE";
  effectiveFrom: string;
  effectiveTo: string | null;
  createdAt: string;
  updatedAt: string;
}

// =// teacher.types.ts yoki teacherPurchase.types.ts
export interface TeacherPurchaseItem {
  product_name_uz: string | null;
  product_name_ru: string | null;
  product_name_en: string | null;
  boughtAt: string;
  coinAmount: number;
  status: "PADDING" | "SUBMITTED" | "REJECTED";
}

export interface TeacherPurchaseHistoryResponse {
  success: boolean;
  data: TeacherPurchaseItem[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface TeacherBusyScheduleResponse {
  success: boolean;
  data: TeacherScheduleItem[];
}

// For /api/v1/teachers/classes/{branchId}?teacherId={teacherId}
// This corresponds to existing getTeacherSubjects query but needs better typing
export interface TeacherClassInfo {
  id: number;
  name: string;
  studentsCount: number;
  description: string;
  room: {
    id: number;
    name: string;
  };
  subject: {
    id: number;
    name: string;
    color: string;
  };
  classTeacher: {
    id: number;
    fullname: string;
  };
}

export interface TeacherSubjectsResponse {
  success: boolean;
  data: {
    teacher: {
      id: number;
      fullname: string;
      photo: string | null;
      phone: string;
    };
    classes: TeacherClassInfo[];
  };
}
