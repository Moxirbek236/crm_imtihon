import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { useDeleteStudentMutation } from "@/features/student/studentApi";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function StudentDelete({
  studentId,
  studentName,
  open,
  setOpen,
  onSuccess,
}: any) {
  const [deleteStudent, { isLoading, isSuccess }] = useDeleteStudentMutation();

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleDelete = async () => {
    try {
      await deleteStudent(studentId).unwrap();
      handleClose();
      toast.success("Talaba butunlay o‘chirildi");
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("O‘chirishda xato:", error);
      toast.error("O‘chirishda xato yuz berdi");
    }
  };

  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) =>
      e.key === "Escape" && handleClose();
    if (open) document.addEventListener("keydown", closeOnEsc);
    return () => document.removeEventListener("keydown", closeOnEsc);
  }, [open]);

  useEffect(() => {
    if (isSuccess) handleClose();
  }, [isSuccess]);

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            onClick={handleClose}
            className={`absolute inset-0 bg-black transition-opacity duration-300 ${open ? "opacity-40" : "opacity-0"
              }`}
          />

          <div
            className={`relative bg-white rounded-xl shadow-lg max-w-[420px] w-full h-auto p-6 z-50 transform transition-all duration-300 ${open
              ? "opacity-100 scale-100 translate-y-0"
              : "opacity-0 scale-95 -translate-y-4"
              }`}>
            {/* Header */}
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
                    Talabani butunlay o‘chirish
                  </h2>
                  <p className="text-sm text-gray-500">
                    {studentName
                      ? `"${studentName}" ismli talabani butunlay o‘chirib yubormoqchimisiz?`
                      : "Bu talabani butunlay o‘chirmoqchimisiz?"}{" "}
                    Bu amalni ortga qaytarib bo'lmaydi.
                  </p>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                disabled={isLoading}>
                <X size={20} />
              </button>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3 mt-6">
              <Button
                onClick={handleClose}
                variant="outline"
                disabled={isLoading}
                className="border rounded-[10px] px-6 py-2.5 text-sm font-semibold text-gray-700 w-auto min-w-[120px] h-[44px] hover:bg-gray-50">
                Bekor qilish
              </Button>

              <Button
                onClick={handleDelete}
                disabled={isLoading}
                className="px-6 py-2.5 text-sm font-semibold text-white rounded-[10px] w-auto min-w-[120px] h-[44px] bg-red-600 hover:bg-red-700 shadow disabled:bg-red-400 disabled:cursor-not-allowed">
                {isLoading ? "O‘chirilmoqda..." : "O‘chirish"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
