import { z } from "zod";

// --- ENUM-lar ---
export const RoleStatusEnum = z.enum(["ACTIVE", "INACTIVE"]);

// --- RoleActions ENUM ---
export const RoleActionsEnum = z.enum([
  "CREATE",
  "DELETE",
  "READ",
  "EDIT",
  "COIN_PLUS",
  "COIN_MINUS",
  "EXPORT",
  "ARCHIVE",
  "ATTENDANCE",
  "HISTORY",
  "PURCHESE_REJECTED",
  "PURCHESE_CONFIRMATION",
  "PAYMENT_VIEW",
  "REPORT_VIEW",
]);

// --- Kategoriya (category + actions) ---
export const RoleCategorySchema = z.object({
  category: z.string(),
  actions: z.array(RoleActionsEnum),
});

// --- Create ---
export const CreateRolePermissionSchema = z.object({
  name: z.string().min(1, "Role nomi kerak"),
  color: z.string().min(1, "Rang majburiy"),
  branchIds: z.array(z.number()).nonempty("Kamida 1 ta filial kerak"),
  categories: z
    .array(RoleCategorySchema)
    .nonempty("Kamida 1 ta category kerak"),
});

// --- Update ---
export const UpdateRolePermissionSchema = z.object({
  name: z.string().optional(),
  color: z.string().optional(),
  categories: z.array(RoleCategorySchema).optional(),
  status: RoleStatusEnum.optional(),
});

// --- RolePermission asosiy model ---
export const RolePermissionSchema = z.object({
  id: z.number(),
  name: z.string(),
  color: z.string(),
  category: z.string().nullable(),
  actions: z.array(RoleActionsEnum).optional(),
  status: RoleStatusEnum,
  role: z.string().nullable(),
  branchId: z.number(),
  centerId: z.number().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  User: z.array(z.unknown()).optional(),
});

// --- Javob turlari ---
export const RolePermissionResponseSchema = z.object({
  success: z.boolean(),
  data: z
    .union([z.array(RolePermissionSchema), RolePermissionSchema])
    .optional(),
  message: z.string().optional(),
});

// --- Qo‘shimcha interfeyslar ---
export interface RoleUser {
  id: number;
  photo: string;
  name: string;
  phone: string;
  email: string;
  birthDay: string; // ISO date (masalan: "2000-01-01T00:00:00.000Z")
  createdAt: string; // ISO date
}

export interface RoleUserResponse {
  success: boolean;
  data: RoleUser[];
}

// --- TypeScript chiqindilari ---
export type RolePermission = z.infer<typeof RolePermissionSchema>;
export type RoleCategory = z.infer<typeof RoleCategorySchema>;
export type CreateRolePermissionRequest = z.infer<typeof CreateRolePermissionSchema>;
export type UpdateRolePermissionRequest = z.infer<typeof UpdateRolePermissionSchema>;
export type RolePermissionResponse = z.infer<typeof RolePermissionResponseSchema>;

// --- Enum TypeScript tipi ---
export type RoleActions = typeof RoleActionsEnum.enum[keyof typeof RoleActionsEnum.enum];
