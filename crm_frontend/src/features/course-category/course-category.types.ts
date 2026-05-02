// 🔹 Typelar
export interface CourseCategory {
    id: number;
    name: string;
    branchId: number;
    createdAt: string;
    updatedAt: string;
  }
  
  export interface CourseCategoryResponse {
    success: boolean;
    data: CourseCategory;
  }
  
  export interface CourseCategoriesResponse {
    success: boolean;
    data: CourseCategory[];
  }
  
  export interface CreateCourseCategoryRequest {
    name: string;
    branchId: number;
  }
  
  export interface UpdateCourseCategoryRequest {
    name: string;
  }