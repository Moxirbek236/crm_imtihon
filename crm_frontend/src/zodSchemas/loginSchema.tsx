import { z } from "zod";

export const loginSchema = z.object({
  identifier: z
    .string()
    .min(1, "Telefon raqam yoki email talab qilinadi")
    .transform((val) => val.trim().replace(/[\s\-\(\)\u00A0\u200B]/g, ""))
    .refine(
      (value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        // +998, 998, yoki 9 raqamli formatlarni qabul qilish
        const phoneRegex = /^(\+?998)?\d{9}$/;
        return emailRegex.test(value) || phoneRegex.test(value);
      },
      "Email yoki telefon raqam (masalan: +998901234567) bo'lishi kerak"
    ),
  password: z
    .string()
    .min(1, "Parol talab qilinadi")
    .min(6, "Parol kamida 6 ta belgi bo'lishi kerak"),
});

export type LoginFormData = z.infer<typeof loginSchema>;