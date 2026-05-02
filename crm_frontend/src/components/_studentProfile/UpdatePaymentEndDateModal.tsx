import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Calendar } from "lucide-react";
import { useUpdatePaymentEndDateMutation } from "@/features/payment/paymentApi";
import { useTranslation } from "react-i18next";

interface UpdatePaymentEndDateModalProps {
  open: boolean;
  onClose: () => void;
  branchId: number;
  studentId: number;
  groupId: number;
  studentName: string;
  groupName: string;
  initialDate?: string;
  onSuccess?: () => void;
}

export default function UpdatePaymentEndDateModal({
  open,
  onClose,
  branchId,
  studentId,
  groupId,
  studentName,
  groupName,
  initialDate = "",
  onSuccess,
}: UpdatePaymentEndDateModalProps) {
  const [paymentEndDate, setPaymentEndDate] = useState(initialDate);
  const [updateEndDate, { isLoading }] = useUpdatePaymentEndDateMutation();
  const { t } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!paymentEndDate) {
      toast.error(t("PleaseSelectDate") || "Iltimos, sanani tanlang");
      return;
    }

    try {
      await updateEndDate({
        branchId,
        studentId,
        groupId,
        paymentEndDate,
      }).unwrap();

      toast.success(t("PaymentEndDateUpdatedSuccessfully") || "To'lov tugash sanasi muvaffaqiyatli yangilandi");
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error("Error updating payment end date:", error);
      toast.error(t("ErrorUpdatingPaymentEndDate") || "To'lov tugash sanasini yangilashda xatolik yuz berdi");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[340px] p-5 rounded-xl">
        <DialogHeader className="space-y-1">
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <Calendar size={18} className="text-purple-600" />
            {t("EditPaymentEndDate") || "To'lov tugash sanasini tahrirlash"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 mt-2">
          <div className="grid grid-cols-2 gap-2 p-2.5 bg-gray-50 rounded-lg border border-gray-100">
            <div className="space-y-0.5">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-gray-500">{t("Student")}</p>
              <p className="text-xs font-bold truncate">{studentName}</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-gray-500">{t("Group")}</p>
              <p className="text-xs font-bold truncate">{groupName}</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="endDate" className="text-xs font-semibold text-gray-700">
              {t("NewPaymentEndDate") || "Yangi to'lov tugash sanasi"}
            </Label>
            <Input
              id="endDate"
              type="date"
              className="h-9 text-xs"
              value={paymentEndDate}
              onChange={(e) => setPaymentEndDate(e.target.value)}
              required
            />
          </div>

          <DialogFooter className="flex flex-row gap-2 pt-2">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={onClose}
              className="flex-1 h-9 text-xs"
            >
              {t("Cancel") || "Bekor qilish"}
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 h-9 bg-purple-600 hover:bg-purple-700 text-xs font-bold shadow-md"
            >
              {isLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                t("Save") || "Saqlash"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
