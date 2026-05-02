// DiscountDeleteModal.tsx
import { useState } from "react";
import { X, Trash2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { formatDate } from "@/lib/helpers/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useDeleteDiscountMutation } from "@/features/group/groupApi";
import { toast } from "sonner";

interface DiscountData {
  id: number;
  studentGroupId: number;
  userId: number;
  branchId: number;
  type: "FIXED" | "PERCENT";
  value: number;
  startDate: string;
  endDate: string;
  reason: string;
  status: "ACTIVE" | "INACTIVE" | "EXPIRED";
  createdAt: string;
  updatedAt: string;
  studentGroup?: {
    group?: {
      name: string;
    };
  };
}

interface DiscountDeleteModalProps {
  discount: DiscountData;
  onClose: () => void;
  onConfirm: () => void;
  studentName: string;
}

export default function DiscountDeleteModal({
  discount,
  onClose,
  onConfirm,
  studentName,
}: DiscountDeleteModalProps) {
  const { branchId } = useAuth();
  const [deleteDiscount, { isLoading }] = useDeleteDiscountMutation();

  const isActive = discount.status === "ACTIVE";

  const handleDelete = async () => {
    try {
      const oldStatus = discount.status;
      const newStatus = isActive ? "INACTIVE" : "ACTIVE";

      await deleteDiscount({
        id: discount.id,
        branchId,
        body: {
          id: discount.id,
          oldStatus,
          newStatus,
        },
      }).unwrap();

      toast.success(
        isActive
          ? "Chegirma muvaffaqiyatli o'chirildi"
          : "Chegirma muvaffaqiyatli faollashtirildi"
      );
      onConfirm();
      onClose();
    } catch (error: any) {
      console.error("Chegirma holatini o'zgartirishda xatolik:", error);
      toast.error(
        error?.data?.message || "Amalni bajarishda xatolik yuz berdi"
      );
    }
  };

  const formatDiscountValue = () => {
    if (discount.type === "FIXED") {
      return `${discount.value.toLocaleString()} UZS`;
    } else {
      return `${discount.value}%`;
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0C111D]/40 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-xl w-full max-w-md shadow-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-lg ${isActive ? "bg-red-50" : "bg-green-50"
                }`}>
              {isActive ? (
                <Trash2 className="w-6 h-6 text-red-600" />
              ) : (
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {isActive ? "Chegirmani o'chirish" : "Chegirmani faollashtirish"}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {isActive
                  ? "Chegirma holati NOFAOL qilinadi"
                  : "Chegirma holati FAOL qilinadi"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Chegirma ma'lumotlari
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">O'quvchi:</span>
                  <span className="font-medium">{studentName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Miqdor/Foiz:</span>
                  <span className="font-medium font-semibold">
                    {formatDiscountValue()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Amal qilish muddati:</span>
                  <span className="font-medium">
                    {formatDate(discount.startDate)} -{" "}
                    {formatDate(discount.endDate)}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-2 mt-2">
                  <span className="text-gray-600">Sabab:</span>
                  <span className="font-medium text-right text-sm">
                    {discount.reason}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition"
            disabled={isLoading}>
            Bekor qilish
          </button>
          <button
            onClick={handleDelete}
            disabled={isLoading}
            className={`flex items-center justify-center gap-2 px-6 py-2 text-white font-medium rounded-lg transition disabled:opacity-50 ${isActive
              ? "bg-red-600 hover:bg-red-700"
              : "bg-green-600 hover:bg-green-700"
              }`}>
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"></div>
                Kutilmoqda...
              </>
            ) : isActive ? (
              <>
                <Trash2 className="w-4 h-4" />
                O'chirish
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Faollashtirish
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
