import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, UserMinus, LogOut } from "lucide-react";
import { useLeaveStudentMutation, useLeaveSchoolStudentMutation } from "@/features/student/studentApi";
import { useGetLeaveReasonsByBranchQuery } from "@/features/reasons/reasonApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StudentLeaveProps {
  studentId: number;
  groupId?: number;
  classId?: number;
  studentName: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  onSuccess?: () => void;
}

interface Reason {
  id: number;
  name_uz: string;
  name_ru?: string;
  name_en?: string;
}

export default function StudentLeave({
  studentId,
  groupId,
  classId,
  studentName,
  open,
  setOpen,
  onSuccess,
}: StudentLeaveProps) {
  const [selectedReason, setSelectedReason] = useState<string>("");
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const { user } = useAuth();
  const isSchoolMode = user?.status === "PRIVATE" && classId;

  // Use leave mutation instead of delete
  const [leaveStudent, { isLoading: isCenterLoading, isSuccess: isCenterSuccess }] = useLeaveStudentMutation();
  const [leaveSchoolStudent, { isLoading: isSchoolLoading, isSuccess: isSchoolSuccess }] = useLeaveSchoolStudentMutation();

  const isLoading = isCenterLoading || isSchoolLoading;
  const isSuccess = isCenterSuccess || isSchoolSuccess;

  // Use leave reasons query instead of delete reasons
  const {
    data: leaveReasonsData,
    isLoading: isReasonsLoading,
    isError: isReasonsError,
    refetch: refetchReasons,
  } = useGetLeaveReasonsByBranchQuery(branchId, {
    skip: !branchId || !open, // Only fetch when modal is open and branchId exists
  });

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setSelectedReason("");
    setOpen(false);
  };

  const handleStudentLeave = async () => {
    if (!selectedReason || !branchId) {
      toast.error("Iltimos, sababni tanlang");
      return;
    }

    // Ensure reasonId is a proper integer
    const reasonId = parseInt(selectedReason, 10);

    if (isNaN(reasonId)) {
      toast.error("Noto'g'ri sabab ID");
      return;
    }

    const data = {
      reasonId: Math.floor(reasonId),
      groupId: Math.floor(groupId),
    };

    try {
      if (isSchoolMode) {
        await leaveSchoolStudent({
          studentId,
          classId,
          reasonId,
        }).unwrap();
      } else {
        await leaveStudent({
          studentId,
          groupId: groupId || 0,
          branchId,
          data: {
            reasonId: Math.floor(reasonId),
            groupId: Math.floor(groupId || 0),
          },
        }).unwrap();
      }

      toast.success(isSchoolMode ? "Talaba sinfdan muvaffaqiyatli chiqarildi" : "Talaba guruhdan muvaffaqiyatli chiqarildi");
      handleClose();

      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      console.error("Talabani guruhdan chiqarishda xato:", error);

      // Show specific error message if available
      const errorMessage =
        error?.data?.message ||
        error?.message ||
        "Talabani guruhdan chiqarishda xato yuz berdi";
      toast.error(errorMessage);
    }
  };

  // Close modal on Escape key
  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) =>
      e.key === "Escape" && handleClose();
    if (open) {
      document.addEventListener("keydown", closeOnEsc);
    }
    return () => document.removeEventListener("keydown", closeOnEsc);
  }, [open]);

  // Refetch reasons when modal opens
  useEffect(() => {
    if (open && branchId) {
      refetchReasons();
    }
  }, [open, branchId, refetchReasons]);

  // Handle success and close modal
  useEffect(() => {
    if (isSuccess) {
      handleClose();
    }
  }, [isSuccess]);

  // If no branchId, show error
  if (!branchId && open) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div
          className="absolute inset-0 bg-black opacity-40"
          onClick={handleClose}
        />
        <div className="relative bg-white rounded-xl shadow-lg max-w-md w-full p-6 z-50">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <X size={24} className="text-red-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Xatolik</h3>
            <p className="text-gray-600 mb-4">
              Filial tanlanmagan. Iltimos, avval filialni tanlang.
            </p>
            <Button onClick={handleClose}>Yopish</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            onClick={handleClose}
            className="absolute inset-0 bg-black transition-opacity duration-300 opacity-40"
          />

          {/* Modal */}
          <div className="relative bg-white rounded-xl shadow-lg max-w-[420px] w-full h-auto p-6 z-50 transform transition-all duration-300 opacity-100 scale-100 translate-y-0">
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <LogOut size={24} className="text-amber-600" />
                </div>
                <div>
                  <h2 className="text-lg text-black mb-[5px] font-semibold">
                    Talabani guruhdan yoki sinfdan chiqarish
                  </h2>
                  <p className="text-sm text-gray-500">
                    {studentName
                      ? `"${studentName}" ismli talabani guruhdan chiqarmoqchimisiz?`
                      : "Bu talabani guruhdan chiqarmoqchimisiz?"}
                    <br />
                    Iltimos, sababni tanlang.
                  </p>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                disabled={isLoading}>
                <X size={20} />
              </button>
            </div>

            {/* Select reason */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Guruhdan (Sinfdan) chiqarish sababi:
              </label>
              <Select
                onValueChange={setSelectedReason}
                value={selectedReason}
                disabled={isReasonsLoading}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Sababni tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {isReasonsLoading ? (
                    <SelectItem value="loading" disabled>
                      Yuklanmoqda...
                    </SelectItem>
                  ) : isReasonsError ? (
                    <SelectItem value="error" disabled>
                      Sabablar yuklanmadi
                    </SelectItem>
                  ) : leaveReasonsData?.data?.length === 0 ? (
                    <SelectItem value="no-reasons" disabled>
                      Sabablar mavjud emas
                    </SelectItem>
                  ) : (
                    leaveReasonsData?.data?.map((item: Reason) => (
                      <SelectItem key={item.id} value={item.id.toString()}>
                        {item.name_uz}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>

              {isReasonsError && (
                <p className="text-sm text-red-600 mt-1">
                  Sabablar yuklanmadi. Iltimos, qayta urinib ko‘ring.
                </p>
              )}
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
                onClick={handleStudentLeave}
                disabled={isLoading || !selectedReason}
                className="px-6 py-2.5 text-sm font-semibold text-white rounded-[10px] w-auto min-w-[120px] h-[44px] bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 disabled:cursor-not-allowed">
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Amalga oshirilmoqda...
                  </span>
                ) : (
                  "Guruhdan (Sinfdan) chiqarish"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
