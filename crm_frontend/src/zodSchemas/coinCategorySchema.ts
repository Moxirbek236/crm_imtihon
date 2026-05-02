import z from "zod";

// 🔹 Zod Schema
export const addReasonSchema = z.object({
  reason_uz: z
    .string()
    .min(3, "O'zbekchada nomi kamida 3 ta belgidan iborat bo'lishi kerak"),
  reason_ru: z
    .string()
    .min(3, "Russiyada nomi kamida 3 ta belgidan iborat bo'lishi kerak"),
  reason_en: z
    .string()
    .min(3, "Englishda nomi kamida 3 ta belgidan iborat bo'lishi kerak"),
  max_coin: z
    .number()
    .int()
    .positive("Coin miqdori 0 dan katta bo'lishi kerak"),
  role: z
    .array(z.string())
    .min(1, "Kamida bir rol tanlang"),
  branchId: z
    .array(z.number())
    .min(1, "Kamida bir filial tanlang"),
});

export type AddReasonFormData = z.infer<typeof addReasonSchema>;


// 🔹 Zod Schema
export const removeReasonSchema = z.object({
  reason_uz: z
    .string()
    .min(3, "O'zbekchada nomi kamida 3 ta belgidan iborat bo'lishi kerak"),
  reason_ru: z
    .string()
    .min(3, "Russiyada nomi kamida 3 ta belgidan iborat bo'lishi kerak"),
  reason_en: z
    .string()
    .min(3, "Englishda nomi kamida 3 ta belgidan iborat bo'lishi kerak"),
  max_coin: z
    .number()
    .int()
    .positive("Coin miqdori 0 dan katta bo'lishi kerak"),
  role: z
    .array(z.string())
    .min(1, "Kamida bir rol tanlang"),
  branchId: z
    .array(z.number())
    .min(1, "Kamida bir filial tanlang"),
});

export type RemoveReasonFormData = z.infer<typeof removeReasonSchema>;