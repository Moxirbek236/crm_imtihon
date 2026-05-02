import z from "zod";

// ✅ Zod Schema
export const plusCoinSchema = z.object({
  reasonId: z
    .number("Sabab tanlanishi shart")
    .min(1, "Sabab tanlanishi kerak"),
  count: z
    .string( "Miqdor kiritilishi shart" )
    .min(1, "Coin miqdori 1 dan katta bo'lishi kerak"),
});

export type PlusCoinForm = z.infer<typeof plusCoinSchema>;

// 🔒 Zod validatsiya sxemasi
export const minusCoinSchema = z.object({
  reasonId: z.number("Sababni tanlang")
  .min(1, "Sabab tanlanishi kerak"),
  count: z
    .string( "Coin sonini kiriting",
    )
    .min(1, "Coin soni 0 dan katta bo‘lishi kerak"),
});

export type MinusCoinForm = z.infer<typeof minusCoinSchema>;