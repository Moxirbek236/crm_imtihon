import z from "zod";

// Zod Schema
export const teacherCreateSchema = z.object({
  phone: z
    .string()
    .min(1, "Telefon raqam talab qilinadi")
    .regex(
      /^\+998\s\d{2}\s\d{3}\s\d{2}\s\d{2}$/,
      "Telefon raqam formati: +998 ## ### ## ## bo'lishi kerak"
    ),
  email: z
    .string()
    .trim()
    .email("Email formati noto'g'ri")
    .or(z.literal("")) // "" holatini ham ruxsat beramiz
    .optional(),
  fullname: z
    .string()
    .min(3, "FIO kamida 3 belgidan iborat bo'lishi kerak")
    .max(100, "FIO 100 belgidan oshmasligi kerak"),
  address: z
    .string()
    .trim()
    .min(1, "Manzil kiritilishi shart"),
  birthday: z.date().refine((date) => {
    const age = new Date().getFullYear() - date.getFullYear();
    return age >= 18 && age <= 100;
  }, "Yoshi 18 dan 100 gacha bo'lishi kerak"),
  password: z
    .string()
    .min(6, "Parol kamida 6 belgidan iborat bo'lishi kerak")
    .max(50, "Parol 50 belgidan oshmasligi kerak"),
  gender: z.enum(["MALE", "FEMALE"], "Jinsni tanlang"),
  description: z.string().optional(),
  photo: z.any().optional(),
});

export type TeacherCreateInput = z.infer<typeof teacherCreateSchema>;

// Zod schema
export const updateTeacherSchema = z.object({
  phone: z
    .string()
    .min(1, "Telefon raqam kiritilishi shart")
    .regex(/^\+998\d{9}$/, "To'g'ri formatda kiriting: +998XXXXXXXXX"),
  email: z
    .string()
    .trim()
    .email("Email formati noto'g'ri")
    .or(z.literal("")) // "" holatini ham ruxsat beramiz
    .optional(),
  fullname: z
    .string()
    .min(3, "FIO kamida 3 ta belgidan iborat bo'lishi kerak")
    .max(100, "FIO 100 ta belgidan oshmasligi kerak"),
  password: z.string().optional(),

  gender: z.enum(["MALE", "FEMALE"], "Jinsni tanlash majburiy"),
  birthday: z.date("Tug'ilgan sanani tanlang"),
  groupSearch: z.string().optional(),
  photo: z.any().optional(),
});

export type UpdateTeacherFormData = z.infer<typeof updateTeacherSchema>;

// ------------- PRIVATE SCHOOL TEACHER -------------- //

export const schoolTeacherCreateSchema = z.object({
  phone: z
    .string()
    .min(1, "Telefon raqam talab qilinadi")
    .regex(
      /^\+998\s\d{2}\s\d{3}\s\d{2}\s\d{2}$/,
      "Telefon raqam formati: +998 ## ### ## ## bo'lishi kerak"
    ),
  email: z
    .string()
    .trim()
    .email("Email formati noto'g'ri")
    .or(z.literal("")) // "" holatini ham ruxsat beramiz
    .optional(),
  fullname: z
    .string()
    .min(3, "FIO kamida 3 belgidan iborat bo'lishi kerak")
    .max(100, "FIO 100 belgidan oshmasligi kerak"),
  address: z
    .string()
    .trim()
    .min(1, "Manzil kiritilishi shart"),
  birthday: z.date().refine((date) => {
    const age = new Date().getFullYear() - date.getFullYear();
    return age >= 18 && age <= 100;
  }, "Yoshi 18 dan 100 gacha bo'lishi kerak"),

  password: z
    .string()
    .min(6, "Parol kamida 6 belgidan iborat bo'lishi kerak")
    .max(50, "Parol 50 belgidan oshmasligi kerak"),
  gender: z.enum(["MALE", "FEMALE"], "Jinsni tanlang"),

  // subject HOZIRCHA YUBORILMAYDI ❌
  // subject: z.number().optional(),

  description: z.string().optional(),
  photo: z.any().optional(),
});

export const updateSchoolTeacherSchema = z.object({
  phone: z
    .string()
    .min(1, "Telefon raqam kiritilishi shart")
    .regex(/^\+998\d{9}$/, "To'g'ri formatda kiriting: +998XXXXXXXXX"),
  email: z
    .string()
    .trim()
    .email("Email formati noto'g'ri")
    .or(z.literal("")) // "" holatini ham ruxsat beramiz
    .optional(),
  fullname: z
    .string()
    .min(3, "FIO kamida 3 ta belgidan iborat bo'lishi kerak")
    .max(100, "FIO 100 ta belgidan oshmasligi kerak"),
  gender: z.enum(["MALE", "FEMALE"], "Jinsni tanlash majburiy"),
  birthday: z.date("Tug'ilgan sanani tanlang"),
  password: z.string().optional(),

  photo: z.any().optional(),
});

export type SchoolTeacherUpdateInput = z.infer<
  typeof updateSchoolTeacherSchema
>;

export type SchoolTeacherCreateInput = z.infer<
  typeof schoolTeacherCreateSchema
>;
