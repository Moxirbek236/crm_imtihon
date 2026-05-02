import { z } from "zod";

export const roomSchema = z.object({
  name: z.string().min(1, "Xona nomi majburiy"),
  capacity: z
    .string()
    .min(1, "Sig‘imi to‘ldirilishi kerak")
    .refine((val) => Number(val) > 0, {
      message: "Sig‘imi 0 dan katta bo‘lishi kerak",
    }),
});

export type RoomFormData = z.infer<typeof roomSchema>;
