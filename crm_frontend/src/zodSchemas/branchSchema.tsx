// src/features/branches/branchesSchema.ts
import { z } from "zod";

export const BranchSchema = z.object({
  id: z.number(),
  name: z.string().min(1, "Filial nomi kerak"),
  phone: z
  .string()
  .min(1, "Telefon raqam talab qilinadi")
  .regex(
    /^\+998\s\d{2}\s\d{3}\s\d{2}\s\d{2}$/,
    "Telefon raqam formati: +998 ## ### ## ## bo'lishi kerak"
  ),  
  address: z.string().min(1, "Manzil kerak"),
});

export const BranchCreateSchema = BranchSchema.omit({ id: true });

export type Branch = z.infer<typeof BranchSchema>;
export type BranchCreateInput = z.infer<typeof BranchCreateSchema>;
