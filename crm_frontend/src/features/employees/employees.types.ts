// --- Types ---
export interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: any;
  photo?: string;
  birthDay?: string;
  coins?: number;
  branchIds?: number[];
  centerId?: number;
  roleId?: number;
  createdAt?: string;
}

export interface Meta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface EmployeesResponse {
  success: boolean;
  data: Employee[];
  meta: Meta;
}
export interface EmployeeResponse {
  success: boolean;
  data: Employee;
}
export interface CreateEmployeeRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  photo?: File;
  birthDay?: string;
  role: string; // ADMIN | CREATOR | TEACHER ...
  branchIds?: number[];
  roleId?: number;
  centerId?: number;
}

export interface UpdateEmployeeRequest {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  photo?: File;
  birthDay?: string;
  role?: any;
  branchIds?: number[];
  roleId?: number;
  centerId?: number;
}
