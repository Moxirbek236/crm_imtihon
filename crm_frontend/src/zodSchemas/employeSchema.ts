import { z } from "zod";

export const employeeCreateSchema = z.object({
  fullname: z
    .string()
    .min(1, "FIO kiritilishi shart")
    .min(3, "FIO kamida 3 ta belgidan iborat bo'lishi kerak")
    .max(100, "FIO 100 ta belgidan oshmasligi kerak"),

  email: z
    .string()
    .min(3, "Email kiritilishi shart")
    .email("To'g'ri email formatini kiriting"),

  phone: z
    .string()
    .min(1, "Telefon raqam talab qilinadi")
    .regex(
      /^\+998\s\d{2}\s\d{3}\s\d{2}\s\d{2}$/,
      "Telefon raqam formati: +998 ## ### ## ## bo'lishi kerak"
    ),

  password: z
    .string()
    .min(1, "Parol kiritilishi shart")
    .min(6, "Parol kamida 6 ta belgidan iborat bo'lishi kerak"),

    birthday: z.string().min(1, "Tug'ilgan sanani kiriting"),


  role: z.string("Lavozimni tanlash shart").min(1, "Lavozimni tanlash shart"),

  photo: z.instanceof(File).optional(),
});

export type EmployeeCreateInput = z.infer<typeof employeeCreateSchema>;

export const updateEmployeeSchema = z.object({
  fullname: z
    .string()
    .min(1, "FIO kiritilishi shart")
    .min(3, "FIO kamida 3 ta belgidan iborat bo'lishi kerak")
    .max(100, "FIO 100 ta belgidan oshmasligi kerak"),

  email: z
    .string()
    .min(3, "Email kiritilishi shart")
    .email("To'g'ri email formatini kiriting"),

  phone: z
    .string()
    .min(1, "Telefon raqam talab qilinadi")
    .regex(
      /^\+998\s\d{2}\s\d{3}\s\d{2}\s\d{2}$/,
      "Telefon raqam formati: +998 ## ### ## ## bo'lishi kerak"
    ),

  birthday: z.date().refine((date) => {
    const age = new Date().getFullYear() - date.getFullYear();
    return age >= 18 && age <= 100;
  }, "Yoshi 18 dan 100 gacha bo'lishi kerak"),

  roleId: z.number("Lavozimni tanlash shart").min(1, "Lavozimni tanlash shart"),

  photo: z.instanceof(File).optional(),
});

export type UpdateEmployeeFormData = z.infer<typeof updateEmployeeSchema>;
