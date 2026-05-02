export const STATIC_ROLES = {
  ADMIN: "ADMIN",
  SUPER_ADMIN: "SUPER_ADMIN",
  CREATOR: "CREATOR",
  TEACHER: "TEACHER",
  PARENT: "PARENT",
  STUDENT: "STUDENT",
  SCHOOL_STUDENT: "SCHOOL_STUDENT",
};

// --- Role Actions Enum ---
export enum RoleActions {
  CREATE = "CREATE",
  DELETE = "DELETE",
  READ = "READ",
  EDIT = "EDIT",
  COIN_PLUS = "COIN_PLUS",
  COIN_MINUS = "COIN_MINUS",
  EXPORT = "EXPORT",
  ARCHIVE = "ARCHIVE",
  ATTENDANCE = "ATTENDANCE",
  HISTORY = "HISTORY",
  PURCHESE_REJECTED = "PURCHESE_REJECTED",
  PURCHESE_CONFIRMATION = "PURCHESE_CONFIRMATION",
  PAYMENT_VIEW = "PAYMENT_VIEW",
  REPORT_VIEW = "REPORT_VIEW",
}

// --- Role Permissions Map ---
export const ROLE_PERMISSIONS_MAP = {
  DASHBOARD: [
    { action: RoleActions.READ, label: "Asosiy oynani ko'rish" },
    { action: RoleActions.PAYMENT_VIEW, label: "To'lovlarni ko'rish" },
    { action: RoleActions.REPORT_VIEW, label: "Hisobotlarni ko'rish" },
  ],
  TEACHERS: [
    { action: RoleActions.CREATE, label: "Qo'shish" },
    { action: RoleActions.READ, label: "Ko'rish" },
    { action: RoleActions.EDIT, label: "O'zgartirish" },
    { action: RoleActions.DELETE, label: "O'chirish" },
    { action: RoleActions.EXPORT, label: "Yuklab olish" },
    { action: RoleActions.COIN_PLUS, label: "Coin qo'shish" },
    { action: RoleActions.COIN_MINUS, label: "Coin olib tashlash" },
    { action: RoleActions.ARCHIVE, label: "Arxivni ko'rish" },
  ],
  STUDENTS: [
    { action: RoleActions.CREATE, label: "Qo'shish" },
    { action: RoleActions.READ, label: "Ko'rish" },
    { action: RoleActions.EDIT, label: "O'zgartirish" },
    { action: RoleActions.DELETE, label: "O'chirish" },
    { action: RoleActions.EXPORT, label: "Yuklab olish" },
    { action: RoleActions.COIN_PLUS, label: "Coin qo'shish" },
    { action: RoleActions.COIN_MINUS, label: "Coin olib tashlash" },
    { action: RoleActions.ATTENDANCE, label: "Davomat qilish" },
    { action: RoleActions.ARCHIVE, label: "Arxivni ko'rish" },
    {action: RoleActions.HISTORY, label: "Tarixni ko'rish"}
  ],
  GROUPS: [
    { action: RoleActions.CREATE, label: "Qo'shish" },
    { action: RoleActions.READ, label: "Ko'rish" },
    { action: RoleActions.EDIT, label: "O'zgartirish" },
    { action: RoleActions.DELETE, label: "O'chirish" },
    { action: RoleActions.EXPORT, label: "Yuklab olish" },
    { action: RoleActions.ARCHIVE, label: "Arxivni ko'rish" },
  ],
  CLASS: [
    { action: RoleActions.CREATE, label: "Qo'shish" },
    { action: RoleActions.READ, label: "Ko'rish" },
    { action: RoleActions.EDIT, label: "O'zgartirish" },
    { action: RoleActions.DELETE, label: "O'chirish" },
    { action: RoleActions.EXPORT, label: "Yuklab olish" },
    { action: RoleActions.ARCHIVE, label: "Arxivni ko'rish" },
  ],
  GIFTS: [
    { action: RoleActions.CREATE, label: "Qo'shish" },
    { action: RoleActions.READ, label: "Ko'rish" },
    { action: RoleActions.EDIT, label: "O'zgartirish" },
    { action: RoleActions.DELETE, label: "O'chirish" },
    { action: RoleActions.EXPORT, label: "Yuklab olish" },
    { action: RoleActions.PURCHESE_REJECTED, label: "Xaridni rad etish" },
    { action: RoleActions.PURCHESE_CONFIRMATION, label: "Xaridni tasdiqlash" },
    { action: RoleActions.ARCHIVE, label: "Arxivni ko'rish" },
  ],
  FINANCE: [
    { action: RoleActions.READ, label: "Ko'rish" },
    { action: RoleActions.PAYMENT_VIEW, label: "To'lovlarni ko'rish" },
    { action: RoleActions.REPORT_VIEW, label: "Hisobotlarni ko'rish" },
    { action: RoleActions.EXPORT, label: "Yuklab olish" },
  ],
  MANAGEMENT: [
    { action: RoleActions.READ, label: "Ko'rish" },
    { action: RoleActions.EDIT, label: "O'zgartirish" },
    { action: RoleActions.EXPORT, label: "Yuklab olish" },
    { action: RoleActions.ARCHIVE, label: "Arxivni ko'rish" },
  ],
  TESTS: [
    { action: RoleActions.CREATE, label: "Qo'shish" },
    { action: RoleActions.READ, label: "Ko'rish" },
    { action: RoleActions.EDIT, label: "O'zgartirish" },
    { action: RoleActions.DELETE, label: "O'chirish" },
    { action: RoleActions.EXPORT, label: "Yuklab olish" },
  ],
};
