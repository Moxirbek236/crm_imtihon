// 🔹 Kurs model (1 dona kurs)
export interface Course {
  id: number;
  name: string;
  description: string;
  durationMinut: number;   // kurs davomiyligi (minutlarda)
  durationMonths: number;  // kurs davomiyligi (oylarda)
  price: string;           // backend string qaytarayapti (masalan: "200")
  color: string;
}

// 🔹 Barcha kurslarni olish (GET /course/all/{branchId})
export interface CoursesResponse {
  success: boolean;
  data: Course[];
}

// 🔹 Bitta kurs olish (GET /course/{id}, POST /course, PUT /course/{id})
export interface CourseResponse {
  success: boolean;
  data: Course;
}

// 🔹 Kurs yaratish uchun (POST /course)
export interface CreateCourseRequest {
  branchId: number[];     // array bo‘lishi kerak: [0]
  categoryId: number;     // kurs qaysi kategoriyaga tegishli
  name: string;
  price: string;
  durationMinut: number;
  durationMonths: number;
  description?: string | null;
  color: string;
}

// 🔹 Kursni yangilash uchun (PUT /course/{id})
export interface UpdateCourseRequest {
  branchId?: number[];
  categoryId?: number;
  name?: string;
  price?: string;
  durationMinut?: number;
  durationMonths?: number;
  description?: string;
  color?: string;
}

export interface CourseBranchesResponse {
  map(arg0: (b: any) => any): unknown;
  length: number;
  success: boolean;
  data: {
    id: number;
    name: string;
  }[];
}