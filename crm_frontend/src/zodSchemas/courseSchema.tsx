import z from "zod";

// ✅ Zod Schema
export const courseSchema = z.object({
  name: z.string().min(2, "Kurs nomi kamida 2 ta belgidan iborat bo‘lishi kerak"),
  price: z
    .string()
    .regex(/^\d+$/, "Faqat raqam kiriting")
    .min(1, "Narx kiritilishi kerak"),
  durationMinut: z.number().min(30, "Kamida 30 daqiqa bo‘lishi kerak"),
  durationMonths: z.number().min(1, "Kamida 1 oy bo‘lishi kerak"),
  description: z.string().optional(),
  color: z.string().nonempty("Rang tanlanishi kerak"),
  categoryId: z.number().min(1, "Kategoriya tanlanishi kerak"),
  branchId: z.array(z.number()).min(1, "Kamida bitta filial tanlanishi kerak"),
});

export type CourseFormData = z.infer<typeof courseSchema>;