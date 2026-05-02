import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { useDeleteTeacherMutation, useUpdateTeacherStatusMutation } from "@/features/teacher/teacherApi";
import { toast } from "sonner";

interface TeacherDeleteProps {
  teacherId: number | null;
  teacherName: string | null;
  open: boolean;
  setOpen: (open: boolean) => void;
  type?: string;
}

export default function TeacherDelete({
  teacherId,
  teacherName,
  open,
  setOpen,
  type = "active",
}: TeacherDeleteProps) {
  const [updateTeacherStatus, { isLoading: isArchiving }] = useUpdateTeacherStatusMutation();
  const [deleteTeacher, { isLoading: isDeleting }] = useDeleteTeacherMutation();

  const isLoading = isArchiving || isDeleting;

  const handleClose = () => {
    setOpen(false);
  };

  const handleDelete = async () => {
    if (!teacherId) return;

    try {
      if (type === "active") {
        // Archive logic
        await updateTeacherStatus({ id: teacherId, status: "INACTIVE" }).unwrap();
        toast.success("O'qituvchi muvaffaqiyatli arxivlandi");
      } else {
        // Permanent delete logic
        await deleteTeacher(teacherId).unwrap();
        toast.success("O'qituvchi muvaffaqiyatli o'chirildi");
      }
      handleClose();
    } catch (error: any) {
      console.error("Action error:", error);
      const message = error?.data?.message || "Xatolik yuz berdi";
      toast.error(message);
    }
  };

  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    if (open) {
      document.addEventListener("keydown", closeOnEsc);
    }
    return () => document.removeEventListener("keydown", closeOnEsc);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        onClick={handleClose}
        className="absolute inset-0 bg-black/40 transition-opacity"
      />

      <div className="relative bg-white rounded-xl shadow-lg max-w-[352px] w-full p-6 z-50 transform transition-all">
        <img
          className="absolute top-[5px] left-[5px] w-[200px]"
          src={DeleteLogo}
          alt="Delete"
        />

        <div className="flex justify-between items-start mb-4">
          <div className="gap-3">
            <div className="w-12 h-12 mb-[20px] rounded-full bg-red-100 flex items-center justify-center">
              <Trash2 size={24} className="text-red-600" />
            </div>
            <div>
              <h2 className="text-lg text-black mb-[5px] font-semibold">
                {type === "active" ? "O'qituvchini arxivlash" : "O'qituvchini o'chirish"}
              </h2>
              <p className="text-sm text-gray-500">
                <span className="font-medium">{teacherName}</span> nomli
                o'qituvchini o'chirishni istaysizmi?{" "}
                {type !== "archive" ? (
                  <span>U arxivga tushadi.</span>
                ) : (
                  <span className="font-bold">U butunlay o'chiriladi.</span>
                )}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button
            onClick={handleClose}
            variant="outline"
            disabled={isLoading}
            className="border rounded-[10px] px-4 py-2.5 text-sm font-semibold text-gray-700 w-[150px] h-[44px] hover:bg-gray-50"
          >
            Bekor qilish
          </Button>

          <Button
            onClick={handleDelete}
            disabled={isLoading}
            className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-red-600 hover:bg-red-700 shadow disabled:opacity-50"
          >
            {isLoading
              ? (type === "active" ? "Arxivlanmoqda..." : "O'chirilmoqda...")
              : (type === "active" ? "Arxivlash" : "O'chirish")}
          </Button>
        </div>
      </div>
    </div>
  );
}