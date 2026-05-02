import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { useUpdateTeacherStatusMutation } from "@/features/teacher/teacherApi";
import { Alert } from "../ui/Alert";
import TrashSvg from "../svg/TrashSvg";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export default function TeacherDeleteProfile({
  teacherId,
}: {
  teacherId: number;
}) {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);

  const navigate = useNavigate();
  const [updateStatus, { isLoading }] = useUpdateTeacherStatusMutation();

  const handleOpen = () => {
    setOpen(true);
    setTimeout(() => setShow(true), 10);
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(() => setOpen(false), 300);
  };

  const handleDelete = async () => {
    try {
      await updateStatus({ id: teacherId, status: "INACTIVE" }).unwrap();
      handleClose();
      toast.success("Muvaffaqiyatli o'chirildi");
      navigate("/teachers");
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("O'chirishda xato yuz berdi");
    }
  };

  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) =>
      e.key === "Escape" && handleClose();
    if (open) document.addEventListener("keydown", closeOnEsc);
    return () => document.removeEventListener("keydown", closeOnEsc);
  }, [open]);

  return (
    <>
      <button
        onClick={handleOpen}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-lg shadow-sm hover:bg-red-50 hover:border-red-300 transition-colors cursor-pointer"
      >
        <Trash2 size={14} />
        <span className="hidden sm:inline">O'chirish</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50  flex items-center justify-center">
          <div
            onClick={handleClose}
            className={`absolute inset-0 bg-black transition-opacity duration-300 ${show ? "opacity-40" : "opacity-0"
              }`}
          />

          <div
            className={`relative bg-white rounded-xl shadow-lg max-w-[352px] w-full h-[260px] p-6 z-50 transform transition-all duration-300 ${show
                ? "opacity-100 scale-100 translate-y-0"
                : "opacity-0 scale-95 -translate-y-4"
              }`}
          >
            <img
              className="absolute top-[5px] left-[5px] w-[200px]"
              src={DeleteLogo}
              alt="Foto"
            />
            <div className="flex justify-between items-start mb-4">
              <div className="gap-3">
                <div className="w-12 h-12 mb-[20px] rounded-full bg-red-100 flex items-center justify-center">
                  <Trash2 size={24} className="text-red-600" />
                </div>
                <div>
                  <h2 className="text-lg text-black mb-[5px] font-semibold">
                    O‘qituvchini o‘chirish
                  </h2>
                  <p className="text-sm text-gray-500">
                    Bu o‘qituvchini o‘chirishni istaysizmi? Ishonchingiz
                    komilmi? U arxivga tushadi.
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
                className="border rounded-[10px] px-4 py-2.5 text-sm font-semibold text-gray-700 w-[150px] h-[44px] hover:bg-gray-50"
              >
                Bekor qilish
              </Button>

              <Button
                onClick={handleDelete}
                disabled={isLoading}
                className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-red-600 hover:bg-red-700 shadow"
              >
                {isLoading ? "O‘chirilmoqda..." : "O‘chirish"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
