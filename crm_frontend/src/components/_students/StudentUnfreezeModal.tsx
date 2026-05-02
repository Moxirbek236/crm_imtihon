"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Snowflake, Sun } from "lucide-react";
import { useUnfreezStudentMutation, useUnfreezeSchoolStudentMutation } from "@/features/student/studentApi";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function StudentUnfreezeModal({
  studentId,
  studentName,
  open,
  setOpen,
  onSuccess,
  groupId,
  classId,
}: any) {
  const { branchId, user } = useAuth();
  const isSchoolMode = user?.status === "PRIVATE" && classId;

  const [unfreezStudent, { isLoading: isLoadingCenter }] = useUnfreezStudentMutation();
  const [unfreezeSchoolStudent, { isLoading: isLoadingSchool }] = useUnfreezeSchoolStudentMutation();

  const isLoading = isLoadingCenter || isLoadingSchool;
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClose = () => {
    setErrorMessage(null);
    setOpen(false);
  };

  const handleUnfreeze = async () => {
    try {
      setErrorMessage(null);

      if (isSchoolMode) {
        await unfreezeSchoolStudent({ studentId, branchId, classId }).unwrap();
      } else {
        await unfreezStudent({ studentId, branchId, groupId }).unwrap();
      }

      onSuccess();
      toast.success("Talaba muvaffaqiyatli muzlatishdan chiqarildi");
      handleClose();
    } catch (error: any) {
      console.error("Xato:", error);

      const message =
        error?.data?.message || error?.message || "Xatolik yuz berdi";

      toast.error(message);
      setErrorMessage(message);
    }
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            onClick={handleClose}
            className="absolute inset-0 bg-black opacity-40"
          />

          <div className="relative bg-white rounded-xl shadow-lg max-w-[400px] w-full p-6 z-50">
            {/* HEADER */}
            <div className="flex justify-between items-start mb-4">
              <div className="gap-3">
                <div className="w-12 h-12 mb-[20px] rounded-full bg-green-100 flex items-center justify-center">
                  <Sun size={24} className="text-green-600" />
                </div>
                <div>
                  <h2 className="text-lg mb-[5px] font-semibold text-black">
                    Talabani muzlatishdan chiqarish
                  </h2>
                  <p className="text-sm text-gray-500">
                    {studentName
                      ? `"${studentName}" ismli talabani muzlatishdan chiqarmoqchimisiz?`
                      : "Bu talabani muzlatishdan chiqarmoqchimisiz?"}
                  </p>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* INFO BOX */}
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start gap-2 mb-2">
                <Sun className="h-4 w-4 text-green-600 mt-0.5" />
                <p className="text-sm font-medium text-green-800">
                  Muzlatishdan chiqarilgandan so'ng:
                </p>
              </div>
              <ul className="text-xs text-green-700 list-disc pl-5 space-y-1">
                <li>
                  Talaba guruhdagi barcha faoliyatlarga qayta kirishi mumkin
                  bo'ladi
                </li>
                <li>O'qish jarayoni davom etadi</li>
                <li>To'lovlar odatdagidek davom etadi</li>
                <li>Muzlatish sababi va sanalari o'chiriladi</li>
              </ul>
            </div>

            {/* ERROR MESSAGE */}
            {errorMessage && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{errorMessage}</p>
              </div>
            )}

            {/* BUTTONS */}
            <div className="flex justify-end gap-3 mt-6">
              <Button
                onClick={handleClose}
                variant="outline"
                disabled={isLoading}
                className="border-gray-300 text-gray-600 hover:bg-gray-50 w-auto min-w-[120px] px-6 h-[44px] rounded-[10px] font-semibold">
                Bekor qilish
              </Button>

              <Button
                onClick={handleUnfreeze}
                disabled={isLoading}
                className="bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 w-auto min-w-[120px] px-6 h-[44px] rounded-[10px] font-semibold">
                {isLoading ? (
                  "Yuborilmoqda..."
                ) : (
                  <>
                    <Sun className="mr-2 h-4 w-4" />
                    Muzlatishdan chiqarish
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
