import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { useChangeSchoolStudentStatusMutation } from "@/features/student/studentApi";
import TrashSvg from "../svg/TrashSvg";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface StudentDeleteProps {
  studentId: number;
  studentName?: string;
}

export default function StudentDeleteProfileSchool({ studentId, studentName }: StudentDeleteProps) {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);

  const navigate = useNavigate();
  const [changeStatus, { isLoading, isSuccess }] = useChangeSchoolStudentStatusMutation();

  const handleOpen = () => {
    setOpen(true);
    setTimeout(() => setShow(true), 10);
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(() => setOpen(false), 300);
  };

  const handleDelete = async () => {
    if (!studentId) return;

    try {
      await changeStatus({ id: studentId, status: "INACTIVE" }).unwrap();
      handleClose();
      navigate("/students");
      toast.success("Muvaffaqiyatli o'chirildi");
    } catch (error) {
      console.error("O'chirishda xato:", error);
      toast.error("O'chirishda xato yuz berdi");
    }
  };

  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) =>
      e.key === "Escape" && handleClose();
    if (open) document.addEventListener("keydown", closeOnEsc);
    return () => document.removeEventListener("keydown", closeOnEsc);
  }, [open]);

  useEffect(() => {
    if (isSuccess) {
      handleClose();
    }
  }, [isSuccess]);

  return (
    <>
      <Button onClick={handleOpen} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white rounded-lg px-4 py-2">
        Delete <TrashSvg />
      </Button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            onClick={handleClose}
            className={`absolute inset-0 bg-black transition-opacity duration-300 ${show ? "opacity-40" : "opacity-0"
              }`}
          />
          <div
            className={`relative bg-white rounded-xl shadow-lg max-w-[420px] w-full h-[260px] p-6 z-50 transform transition-all duration-300 ${show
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
                    O'quvchini o'chirish
                  </h2>
                  <p className="text-sm text-gray-500">
                    {studentName
                      ? `"${studentName}" ismli o'quvchini o'chirishni istaysizmi?`
                      : "Bu o'quvchini o'chirishni istaysizmi?"
                    } Ishonchingiz komilmi? U arxivga tushadi.
                  </p>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                disabled={isLoading}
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
                className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-red-600 hover:bg-red-700 shadow disabled:bg-red-400 disabled:cursor-not-allowed"
              >
                {isLoading ? "O'chirilmoqda..." : "O'chirish"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
