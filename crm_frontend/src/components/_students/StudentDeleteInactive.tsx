import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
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

export default function StudentDeleteInactive({
    studentId,
    groupId,
    classId,
    studentName,
    open,
    setOpen,
    onSuccess,
}: any) {
    const [selectedReason, setSelectedReason] = useState<string>("");
    const branchId = useSelector((state: RootState) => state.branch.branchId);
    const { user } = useAuth();
    const isSchoolMode = user?.status === "PRIVATE" && classId;

    const [leaveStudent, { isLoading: isCenterLoading, isSuccess: isCenterSuccess }] = useLeaveStudentMutation();
    const [leaveSchoolStudent, { isLoading: isSchoolLoading, isSuccess: isSchoolSuccess }] = useLeaveSchoolStudentMutation();

    const isLoading = isCenterLoading || isSchoolLoading;
    const isSuccess = isCenterSuccess || isSchoolSuccess;

    const {
        data: leaveReasonsData,
        isLoading: isReasonsLoading,
        isError: isReasonsError,
        refetch: refetchReasons,
    } = useGetLeaveReasonsByBranchQuery(branchId, {
        skip: !branchId || !open,
    });

    const handleOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setSelectedReason("");
        setOpen(false);
    };

    const handleDelete = async () => {
        if (!selectedReason || !branchId) {
            toast.error("Iltimos, sababni tanlang");
            return;
        }

        const reasonId = parseInt(selectedReason, 10);

        if (isNaN(reasonId)) {
            toast.error("Noto'g'ri sabab ID");
            return;
        }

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
                    groupId: groupId || 0,
                    branchId,
                    data: {
                        reasonId,
                        groupId: groupId || 0,
                    },
                }).unwrap();
            }
            toast.success("Talaba muvaffaqiyatli o'chirildi");
            handleClose();
            if (onSuccess) onSuccess();
        } catch (error: any) {
            console.error("O‘chirishda xato:", error);
            toast.error(error?.data?.message || error?.message || "Xatolik yuz berdi");
        }
    };

    useEffect(() => {
        const closeOnEsc = (e: KeyboardEvent) => e.key === "Escape" && handleClose();
        if (open) document.addEventListener("keydown", closeOnEsc);
        return () => document.removeEventListener("keydown", closeOnEsc);
    }, [open]);

    useEffect(() => {
        if (open && branchId) {
            refetchReasons();
        }
    }, [open, branchId, refetchReasons]);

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
                                        Nofaol talabani o'chirish
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                        {studentName
                                            ? `"${studentName}" ismli talabani butunlay o'chirasizmi? U guruhdan chiqib ketadi.`
                                            : "Bu talabani guruhdan butunlay o'chirasizmi?"}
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

                        {/* Select reason */}
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                O'chirish sababi:
                            </label>
                            <Select
                                onValueChange={setSelectedReason}
                                value={selectedReason}
                                disabled={isReasonsLoading}>
                                <SelectTrigger className="w-full relative z-50 bg-white">
                                    <SelectValue placeholder="Sababni tanlang" />
                                </SelectTrigger>
                                <SelectContent className="z-[60] bg-white">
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
                                disabled={isLoading || !selectedReason}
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
