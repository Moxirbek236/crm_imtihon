import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Trash2, Archive } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { useDeleteSchoolStudentMutation, useChangeSchoolStudentStatusMutation } from "@/features/student/studentApi";
import { useGetDeleteReasonsByBranchQuery } from "@/features/reasons/reasonApi";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";

interface StudentDeleteSchoolProps {
  studentId: number | null;
  studentName?: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  onSuccess?: () => void;
  type?: "active" | "archive";
}

export default function StudentDeleteSchool({
  studentId,
  studentName,
  open,
  setOpen,
  onSuccess,
  type = "active",
}: StudentDeleteSchoolProps) {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const { branchId } = useAuth();

  const [deleteSchoolStudent, { isLoading: isDeleting }] = useDeleteSchoolStudentMutation();
  const [archiveSchoolStudent, { isLoading: isArchiving }] = useChangeSchoolStudentStatusMutation();

  const isLoading = isDeleting || isArchiving;

  const {
    data: deleteData,
    isLoading: isReasonLoading,
  } = useGetDeleteReasonsByBranchQuery(branchId, { skip: !branchId || !open || type === "active" });

  const handleClose = () => {
    setSelectedReason(null);
    setOpen(false);
  };

  const handleDelete = async () => {
    if (!studentId) return;

    // For permanent delete (type="archive"), reason is required
    if (type === "archive" && !selectedReason) {
      toast.error("Iltimos, o'chirish sababini tanlang");
      return;
    }

    try {
      if (type === "active") {
        // Archiving (Active -> Archive)
        await archiveSchoolStudent({ id: studentId, status: "ARCHIVE" }).unwrap();
        toast.success("Talaba muvaffaqiyatli arxivlandi");
      } else {
        // Permanent Delete (Archive -> Gone)
        await deleteSchoolStudent(studentId).unwrap();
        toast.success("Talaba muvaffaqiyatli o'chirildi");
      }
      handleClose();
      onSuccess?.();
    } catch (error) {
      console.error("Amaliyotda xato:", error);
      toast.error("Xatolik yuz berdi");
    }
  };

  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) =>
      e.key === "Escape" && handleClose();
    if (open) document.addEventListener("keydown", closeOnEsc);
    return () => document.removeEventListener("keydown", closeOnEsc);
  }, [open]);

  if (!open) return null;

  const isArchiveMode = type === "active";

  return (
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
          }`}
      >
        {/* Header */}
        <img
          className="absolute top-[5px] left-[5px] w-[200px]"
          src={DeleteLogo}
          alt="Delete"
        />

        <div className="flex justify-between items-start mb-4">
          <div className="gap-3">
            <div className={`w-12 h-12 mb-[20px] rounded-full flex items-center justify-center ${isArchiveMode ? "bg-yellow-100" : "bg-red-100"}`}>
              {isArchiveMode ? (
                <Archive size={24} className="text-yellow-600" />
              ) : (
                <Trash2 size={24} className="text-red-600" />
              )}
            </div>
            <div>
              <h2 className="text-lg text-black mb-[5px] font-semibold">
                {isArchiveMode ? "O'quvchini arxivlash" : "O'quvchini o'chirish"}
              </h2>
              <p className="text-sm text-gray-500">
                {studentName
                  ? `"${studentName}" ismli o'quvchini ${isArchiveMode ? "arxivlamoqchimisiz" : "o'chirmoqchimisiz"}?`
                  : `Bu o'quvchini ${isArchiveMode ? "arxivlamoqchimisiz" : "o'chirmoqchimisiz"}?`}{" "}

                {!isArchiveMode && (
                  <span className="font-bold text-red-600 block mt-1">
                    O'quvchi butunlay o'chiriladi va qayta tiklanmaydi!
                  </span>
                )}
                {isArchiveMode && (
                  <span className="block mt-1">
                    Uni keyinroq arxivdan qaytarishingiz mumkin.
                  </span>
                )}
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

        {/* Select sabab - Only for Permanent Delete */}
        {!isArchiveMode && (
          <div className="mt-4">
            <label className="text-sm font-medium text-gray-700">
              O'chirish sababi:
            </label>
            <Select
              onValueChange={(val) => setSelectedReason(val)}
              value={selectedReason ?? ""}
            >
              <SelectTrigger className="w-full mt-1">
                <SelectValue placeholder="Sababni tanlang" />
              </SelectTrigger>
              <SelectContent>
                {isReasonLoading ? (
                  <SelectItem value="loading">Yuklanmoqda...</SelectItem>
                ) : (
                  deleteData?.data?.map((item: any) => (
                    <SelectItem key={item.id} value={item.name_uz}>
                      {item.name_uz}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Buttons */}
        <div className="flex justify-end gap-3 mt-6">
          <Button
            onClick={handleClose}
            variant="outline"
            disabled={isLoading}
            className="border rounded-[10px] px-6 py-2.5 text-sm font-semibold text-gray-700 w-auto min-w-[120px] h-[44px] hover:bg-gray-50"
          >
            Bekor qilish
          </Button>

          <Button
            onClick={handleDelete}
            disabled={isLoading || (!isArchiveMode && !selectedReason)}
            className={`px-6 py-2.5 text-sm font-semibold text-white rounded-[10px] w-auto min-w-[120px] h-[44px] shadow disabled:opacity-50 disabled:cursor-not-allowed ${isArchiveMode ? "bg-yellow-600 hover:bg-yellow-700" : "bg-red-600 hover:bg-red-700"
              }`}
          >
            {isLoading
              ? (isArchiveMode ? "Arxivlanmoqda..." : "O'chirilmoqda...")
              : (isArchiveMode ? "Arxivlash" : "O'chirish")}
          </Button>
        </div>
      </div>
    </div>
  );
}
