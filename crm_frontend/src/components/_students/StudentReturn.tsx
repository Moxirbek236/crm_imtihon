"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X, CheckCircle2, UserCheck, AlertCircle } from "lucide-react";
import { useUnfreezStudentMutation, useUpdateStudentsStatusMutation, useUnfreezeSchoolStudentMutation } from "@/features/student/studentApi";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function StudentReturn({
  studentId,
  groupId,
  classId,
  studentName,
  open,
  setOpen,
  isArchived,
  onSuccess,
}: any) {
  const { branchId, user } = useAuth();
  const isSchoolMode = user?.status === "PRIVATE" && classId;

  const [unfreezStudent, { isLoading: isCenterUnfreezing }] = useUnfreezStudentMutation();
  const [unfreezeSchoolStudent, { isLoading: isSchoolUnfreezing }] = useUnfreezeSchoolStudentMutation();
  const [updateStatus, { isLoading: restoring }] = useUpdateStudentsStatusMutation();

  const unfreezing = isCenterUnfreezing || isSchoolUnfreezing;
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isLoading = unfreezing || restoring;

  const handleClose = () => {
    setErrorMessage(null);
    setOpen(false);
  };

  const handleUnfreeze = async () => {
    try {
      setErrorMessage(null);

      if (isArchived) {
        await updateStatus(Number(studentId)).unwrap();
      }

      if (isSchoolMode) {
        await unfreezeSchoolStudent({
          studentId,
          branchId,
          classId,
        }).unwrap();
      } else {
        await unfreezStudent({
          studentId,
          branchId,
          groupId,
        }).unwrap();
      }

      onSuccess();
      toast.success(isSchoolMode ? "Talaba sinfga qaytarildi" : "Talaba muvaffaqiyatli guruhga qaytarildi");
      handleClose();
    } catch (error: any) {
      console.error("Xato:", error);
      const message = error?.data?.message || error?.message || "Xatolik yuz berdi";
      toast.error(message);
      setErrorMessage(message);
    }
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <div
          onClick={handleClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 animate-in fade-in"
        />

        {/* Modal */}
        <div className="relative bg-white rounded-2xl shadow-xl max-w-[440px] w-full p-6 z-50 transform transition-all duration-300 animate-in fade-in zoom-in-95 border border-gray-100">
          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors p-1.5 rounded-xl hover:bg-gray-100"
            disabled={isLoading}
          >
            <X size={20} />
          </button>

          {/* Header */}
          <div className="flex flex-col items-center text-center mt-2 mb-6">
            <div className="w-14 h-14 rounded-full bg-purple-50 flex items-center justify-center mb-4 border border-purple-100">
              <UserCheck size={28} className="text-purple-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              {isSchoolMode ? "Sinfga qaytarish" : "Guruhga qaytarish"}
            </h2>
            <p className="text-sm text-gray-500 max-w-[300px]">
              {studentName
                ? `"${studentName}" ismli talabani ${isSchoolMode ? "sinfga" : "guruhga"} qaytarmoqchimisiz?`
                : `Bu talabani ${isSchoolMode ? "sinfga" : "guruhga"} qaytarmoqchimisiz?`}
            </p>
          </div>

          {/* Info Area */}
          <div className="bg-[#F9FAFB] rounded-xl p-4 border border-gray-100 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="h-4 w-4 text-purple-600" />
              <p className="text-sm font-semibold text-gray-800">
                Qaytarilgandan so'ng:
              </p>
            </div>
            <ul className="space-y-2.5 pl-1">
              <li className="flex items-center gap-3 text-sm text-gray-600">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 flex-shrink-0" />
                <span>Talaba barcha faoliyatlarga qayta kira oladi</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-600">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 flex-shrink-0" />
                <span>O'qish va davomat jarayoni davom etadi</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-600">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 flex-shrink-0" />
                <span>To'lovlar tizimi faollashadi</span>
              </li>
            </ul>
          </div>

          {/* ERROR MESSAGE */}
          {errorMessage && (
            <div className="mb-6 p-3.5 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2.5">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700 font-medium leading-relaxed">{errorMessage}</p>
            </div>
          )}

          {/* BUTTONS */}
          <div className="flex gap-3">
            <Button
              onClick={handleClose}
              variant="outline"
              disabled={isLoading}
              className="flex-1 h-11 text-sm font-medium text-gray-700 border-gray-200 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              Bekor qilish
            </Button>

            <Button
              onClick={handleUnfreeze}
              disabled={isLoading}
              className="flex-1 h-11 text-sm font-medium text-white rounded-xl bg-purple-600 hover:bg-purple-700 shadow-sm transition-colors"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Bajarilmoqda...
                </span>
              ) : (
                "Qaytarish"
              )}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

