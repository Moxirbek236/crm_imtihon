import z from "zod";

// Zod Schema
export const groupSchema = z.object({
  groupName: z.string().min(1, "Guruh nomini kiriting").trim(),
  courseId: z.string().min(1, "Kursni tanlang"),
  roomId: z.string().min(1, "Xonani tanlang"),
  selectedDays: z.array(z.number()).min(1, "Kamida bitta kun tanlang"),
  startTime: z.string().min(1, "Dars vaqtini kiriting"),
  startDate: z.string().min(1, "Boshlanish sanasini kiriting"),
  endDate: z.string().min(1, "Tugash sanasini kiriting"),
  selectedTeachers: z.array(z.any()).optional(),
  selectedStudents: z.array(z.any()).optional(),
});
// }).refine(
//   (data) => {
//     if (data.startDate && data.endDate) {
//       return new Date(data.endDate) > new Date(data.startDate);
//     }
//     return true;
//   },
//   {
//     message: "Tugash sanasi boshlanish sanasidan keyin bo'lishi kerak",
//     path: ["endDate"],
//   }
// );

export type GroupFormData = z.infer<typeof groupSchema>;
