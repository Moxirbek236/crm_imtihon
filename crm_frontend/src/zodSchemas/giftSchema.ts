import { z } from "zod";

// Define the Zod schema for form validation
export const giftSchema = z.object({
  name_uz: z.string().min(1, "O'zbekcha nomi kiritilishi shart"),
  name_ru: z.string().optional(),
  name_en: z.string().optional(),
  description_uz: z.string().min(1, "O'zbekcha ta'rifi kiritilishi shart"),
  description_ru: z.string().optional(),
  description_en: z.string().optional(),
  price: z
    .string()
    .min(1, "Narx kiritilishi shart")
    .regex(/^\d+$/, "Narx faqat raqamlardan iborat bo'lishi kerak"),
  amount: z
    .string()
    .min(1, "Sovg'alar soni kiritilishi shart")
    .regex(/^\d+$/, "Son faqat raqamlardan iborat bo'lishi kerak"),
  productCategoryIds: z
    .array(z.number())
    .min(1, "Hech bo'lmaganda bitta kategoriya tanlanishi shart"),
  branchId: z
    .array(z.number())
    .min(1, "Hech bo'lmaganda bitta filial tanlanishi shart"),
  img: z.instanceof(File, { message: "Rasm yuklanishi shart" }).optional(),
});

export type GiftFormData = z.infer<typeof giftSchema>;
