// src/zodSchemas/subjectSchema.ts
import { z } from "zod";

export const subjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  color: z.string().optional(),
  branchId: z.array(z.number()).min(1),
  classes: z.array(
    z.object({
      class: z.number(),
      count: z.number().optional(),
    })
  ),
});

export type SubjectFormData = z.infer<typeof subjectSchema>;
