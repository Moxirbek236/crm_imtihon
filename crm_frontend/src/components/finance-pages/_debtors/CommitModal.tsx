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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useAddCommentMutation } from "@/features/payment/paymentApi";
import type { Debtor } from "@/features/payment/payment.types";
import { useTranslation } from "react-i18next";

interface CommitModalProps {
  open: boolean;
  onClose: () => void;
  debtor: Debtor | null;
  onSuccess?: () => void;
}

export default function CommitModal({
  open,
  onClose,
  debtor,
  onSuccess,
}: CommitModalProps) {
  const { branchId } = useAuth();
  const [date, setDate] = useState("");
  const [comment, setComment] = useState("");

  const [addComment, { isLoading }] = useAddCommentMutation();
  const { t } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!debtor) return;

    if (!date) {
      toast.error(t("DebtorsCommitModalDateError"));
      return;
    }
    if (!comment) {
      toast.error(t("DebtorsCommitModalCommentError"));
      return;
    }

    try {
      // Format the text to include the date as requested
      const fullText = `${t("DebtorsCommitModalDate")} ${date}. ${comment}`;

      await addComment({
        branchId,
        text: fullText,
        studentId: debtor.id,
      }).unwrap();

      toast.success(t("DebtorsCommitModalSuccess"));
      onSuccess?.();
      handleClose();
    } catch (error) {
      console.error("Error creating commitment:", error);
      toast.error(t("DebtorsCommitModalError"));
    }
  };

  const handleClose = () => {
    setDate("");
    setComment("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("DebtorsCommitModalTitle")}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>{t("DebtorsCommitModalStudent")}</Label>
            <div className="p-2 bg-gray-100 rounded-md text-sm font-medium">
              {debtor?.fullname}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">{t("DebtorsCommitModalDate")}</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="comment">Izoh</Label>
            <Textarea
              id="comment"
              placeholder={t("DebtorsCommitModalCommentPlaceholder")}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              {t("DebtorsCommitModalCancel")}
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("DebtorsCommitModalLoading")}
                </>
              ) : (
                t("DebtorsCommitModalSave")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
