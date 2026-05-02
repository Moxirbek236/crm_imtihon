import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, ArrowRightLeft } from "lucide-react";
import { useLeaveStudentMutation, useLeaveSchoolStudentMutation } from "@/features/student/studentApi";
import { useGetLeaveReasonsByBranchQuery } from "@/features/reasons/reasonApi";
import { useGetAllGroupsQuery } from "@/features/group/groupApi";
import { useAddStudentToGroupMutation } from "@/features/studentGroup/studentGroupApi";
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

interface StudentTransferProps {
  studentId: number;
  oldGroupId?: number;
  classId?: number;
  studentName: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  onSuccess?: () => void;
}

export default function StudentTransferModal({
  studentId,
  oldGroupId,
  classId,
  studentName,
  open,
  setOpen,
  onSuccess,
}: StudentTransferProps) {
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [selectedNewGroup, setSelectedNewGroup] = useState<string>("");
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const { user } = useAuth();
  const isSchoolMode = user?.status === "PRIVATE" && classId;

  const [leaveStudent, { isLoading: isCenterLeaveLoading }] = useLeaveStudentMutation();
  const [leaveSchoolStudent, { isLoading: isSchoolLeaveLoading }] = useLeaveSchoolStudentMutation();
  const [addStudentToGroup, { isLoading: isAddLoading }] = useAddStudentToGroupMutation();

  const isLeaving = isCenterLeaveLoading || isSchoolLeaveLoading;
  const isLoading = isLeaving || isAddLoading;

  const {
    data: leaveReasonsData,
    isLoading: isReasonsLoading,
    isError: isReasonsError,
    refetch: refetchReasons,
  } = useGetLeaveReasonsByBranchQuery(branchId, {
    skip: !branchId || !open,
  });

  const {
    data: groupsData,
    isLoading: isGroupsLoading,
    isError: isGroupsError,
    refetch: refetchGroups,
  } = useGetAllGroupsQuery(
    { branchId, status: "ACTIVE", limit: 100 },
    { skip: !branchId || !open }
  );

  const handleClose = () => {
    setSelectedReason("");
    setSelectedNewGroup("");
    setOpen(false);
  };

  const handleTransfer = async () => {
    if (!selectedNewGroup) {
      toast.error("Iltimos, yangi guruhni tanlang");
      return;
    }
    if (!selectedReason) {
      toast.error("Iltimos, eski guruhdan chiqish sababini tanlang");
      return;
    }
    if (!branchId || !oldGroupId) {
      toast.error("Xatolik: Tarmoq yoki eski guruh aniqlanmadi");
      return;
    }

    const reasonId = parseInt(selectedReason, 10);
    const targetGroupId = parseInt(selectedNewGroup, 10);

    if (isNaN(reasonId) || isNaN(targetGroupId)) {
      toast.error("Noto'g'ri ma'lumot kiritildi");
      return;
    }

    try {
      // 1. Add to the new group FIRST
      await addStudentToGroup({
        studentId: studentId,
        groupId: targetGroupId,
        branchId,
      }).unwrap();

      // 2. Leave the old group (to save the reason)
      try {
        if (isSchoolMode && classId) {
          await leaveSchoolStudent({
            studentId,
            classId,
            reasonId,
          }).unwrap();
        } else {
          await leaveStudent({
            studentId,
            groupId: oldGroupId,
            branchId,
            data: {
              reasonId,
              groupId: oldGroupId,
            },
          }).unwrap();
        }
      } catch (leaveError: any) {
        // Agar backend yangi guruhga qo'shilganda avtomatik eski guruhdan chiqargan bo'lsa
        // Yoki bola allaqachon chiqarilgan bo'lsa, xatoni e'tiborsiz qoldiramiz.
        console.warn("Eski guruhdan chiqarishda xato (ehtimol avto-chiqarildi):", leaveError);
        const errMsg = leaveError?.data?.message || "";
        if (!errMsg.toLowerCase().includes("already left")) {
           toast.error("Bola yangi guruhga qo'shildi, lekin eski guruhdan sababni saqlashda xatolik: " + errMsg);
        }
      }

      toast.success("Talaba muvaffaqiyatli boshqa guruhga o'tkazildi!");
      handleClose();

      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      console.error("Guruhni o'zgartirishda xato:", error);
      const errorMessage =
        error?.data?.message ||
        error?.message ||
        "Talabani ko'chirishda xatolik yuz berdi";
      toast.error(errorMessage);
    }
  };

  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) => e.key === "Escape" && handleClose();
    if (open) {
      document.addEventListener("keydown", closeOnEsc);
    }
    return () => document.removeEventListener("keydown", closeOnEsc);
  }, [open]);

  useEffect(() => {
    if (open && branchId) {
      refetchReasons();
      refetchGroups();
    }
  }, [open, branchId, refetchReasons, refetchGroups]);

  if (!branchId && open) {
    return null;
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
             onClick={handleClose}
            className="absolute inset-0 bg-black transition-opacity duration-300 opacity-40"
          />

          <div className="relative bg-white rounded-xl shadow-lg max-w-[420px] w-full p-6 z-50">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <ArrowRightLeft size={24} className="text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg text-black mb-[5px] font-semibold">
                    Guruhga ko'chirish
                  </h2>
                  <p className="text-sm text-gray-500">
                    "{studentName}" ismli talabani bir guruhdan boshqa guruhga almashtirasizmi?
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

            <div className="mt-4 flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ko'chiriladigan yangi guruhni tanlang:
                </label>
                <Select
                  onValueChange={setSelectedNewGroup}
                  value={selectedNewGroup}
                  disabled={isGroupsLoading || isLoading}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Yangi guruhni tanlang" />
                  </SelectTrigger>
                  <SelectContent>
                    {isGroupsLoading ? (
                      <SelectItem value="loading" disabled>
                        Yuklanmoqda...
                      </SelectItem>
                    ) : isGroupsError ? (
                      <SelectItem value="error" disabled>
                        Guruhlar yuklanmadi
                      </SelectItem>
                    ) : groupsData?.data?.filter(g => g.id !== oldGroupId)?.length === 0 ? (
                      <SelectItem value="no-groups" disabled>
                        Boshqa faol guruhlar mavjud emas
                      </SelectItem>
                    ) : (
                      groupsData?.data?.filter(g => g.id !== oldGroupId)?.map((item: any) => (
                        <SelectItem key={item.id} value={item.id.toString()}>
                          {item.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Eski guruhdan o'chirish sababi:
                </label>
                <Select
                  onValueChange={setSelectedReason}
                  value={selectedReason}
                  disabled={isReasonsLoading || isLoading}>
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
                      leaveReasonsData?.data?.map((item: any) => (
                        <SelectItem key={item.id} value={item.id.toString()}>
                          {item.name_uz}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <Button
                onClick={handleClose}
                variant="outline"
                disabled={isLoading}
                className="border rounded-[10px] px-6 py-2.5 text-sm font-semibold text-gray-700 w-auto min-w-[120px] h-[44px] hover:bg-gray-50">
                Bekor qilish
              </Button>

              <Button
                onClick={handleTransfer}
                disabled={isLoading || !selectedReason || !selectedNewGroup}
                className="px-6 py-2.5 text-sm font-semibold text-white rounded-[10px] w-auto min-w-[120px] h-[44px] bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed">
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
                    Ko'chirilmoqda...
                  </span>
                ) : (
                  "Guruhga ko'chirish"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
