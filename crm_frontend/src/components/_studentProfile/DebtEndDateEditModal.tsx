import { useState, useEffect } from "react";
import { format } from "date-fns";
import { X, Calendar } from "lucide-react";
import { DatePicker } from "../customUI/DatePicker";
import { toast } from "sonner";
import { useUpdatePaymentEndDateMutation } from "@/features/payment/paymentApi";

interface DebtEndDateEditModalProps {
    onClose: () => void;
    studentId: number;
    groupId: number;
    branchId: number;
    studentName: string;
    groupName?: string;
    refetch: () => void;
}

export default function DebtEndDateEditModal({
    onClose,
    studentId,
    groupId,
    branchId,
    studentName,
    groupName,
    refetch,
}: DebtEndDateEditModalProps) {
    const [show, setShow] = useState(true);
    const [paymentEndDate, setPaymentEndDate] = useState<Date>(new Date());
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [updatePaymentEndDate, { isLoading }] = useUpdatePaymentEndDateMutation();

    const handleClose = () => {
        setShow(false);
        setTimeout(() => onClose(), 300);
    };

    const formatDateForAPI = (date: Date): string => {
        // End date requires a complete ISO format according to Swagger
        // e.g. "2025-03-22T00:00:00.000Z"
        const newDate = new Date(date);
        newDate.setHours(0, 0, 0, 0);
        return newDate.toISOString();
    };

    const handleSubmit = async () => {
        if (!paymentEndDate) {
            toast.error("Sanani tanlang");
            return;
        }

        setIsSubmitting(true);

        try {
            const requestBody = {
                studentId: +studentId,
                groupId,
                branchId,
                paymentEndDate: formatDateForAPI(paymentEndDate),
            };

            await updatePaymentEndDate(requestBody).unwrap();

            toast.success("Qarz muddati muvaffaqiyatli tahrirlandi");
            refetch();
            handleClose();
        } catch (error: any) {
            console.error("Qarz muddatini tahrirlashda xatolik:", error);
            toast.error(
                error?.data?.message || "Xatolik yuz berdi"
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <div
                onClick={handleClose}
                className={`absolute inset-0 bg-[#0C111D] transition-opacity duration-300 ${show ? "opacity-40" : "opacity-0"
                    }`}
            />

            <div
                className={`relative bg-white rounded-xl shadow-lg max-w-[400px] w-full max-h-[90vh] overflow-y-auto p-6 transform transition-all duration-300 ${show
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 -translate-y-4"
                    }`}>
                <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-12 h-12 p-3 rounded-full border border-[#EAECF0] shadow-sm">
                            <Calendar size={24} color="#344054" />
                        </div>
                        <div>
                            <h2 className="text-lg text-[#101828] font-semibold">
                                Qarz muddatini tahrirlash
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {studentName} {groupName ? ` - ${groupName}` : ""}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Guruhdan chiqish / To'lov tugash sanasi
                    </label>
                    <DatePicker
                        value={paymentEndDate}
                        onChange={(date?: Date) => date && setPaymentEndDate(date)}
                    />
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={handleClose}
                        disabled={isSubmitting || isLoading}
                        className="flex-1 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed">
                        Bekor qilish
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting || isLoading || !paymentEndDate}
                        className="flex-1 py-3 rounded-lg bg-[#7F56D9] text-white font-medium hover:bg-[#6E46C9] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center">
                        {isSubmitting || isLoading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                Saqlanmoqda...
                            </>
                        ) : (
                            "Saqlash"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
