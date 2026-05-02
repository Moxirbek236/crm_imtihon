"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useUpdatePaymentMethodMutation } from "@/features/payment/paymentApi";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import type { PaymentMethodData } from "@/features/payment/payment.types";
import { useTranslation } from "react-i18next";

interface PaymentMethodUpdateProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paymentMethod: PaymentMethodData | null;
  onSuccess?: () => void;
}

export function PaymentMethodUpdate({
  open,
  onOpenChange,
  paymentMethod,
  onSuccess,
}: PaymentMethodUpdateProps) {
  const { branchId } = useAuth();
  const { t } = useTranslation();
  const [name, setName] = useState("");

  const [updatePaymentMethod, { isLoading }] = useUpdatePaymentMethodMutation();

  // Update form when paymentMethod changes
  useEffect(() => {
    if (paymentMethod) {
      setName(paymentMethod.name);
    } else {
      setName("");
    }
  }, [paymentMethod, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!paymentMethod || !name.trim()) {
      toast.error("To'lov usuli nomini kiriting");
      return;
    }

    try {
      await updatePaymentMethod({
        id: paymentMethod.id,
        name: name.trim().toUpperCase(),
        branchId,
      }).unwrap();

      toast.success(
        `${t("PaymentMethodsUpdateTo'lovUsuliMuvaffaqiyatliYangilandi")}`,
      );
      setName("");
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      console.error("Update payment method error:", error);
      toast.error(
        error?.data?.message ||
          t("PaymentMethodsUpdateTo'lovUsuliniYangilashdaXatolikYuzBerdi"),
      );
    }
  };

  const handleClose = () => {
    setName("");
    onOpenChange(false);
  };

  if (!paymentMethod) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {t("PaymentMethodsUpdateTo'lovUsuliniTahrirlash")}
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {t("PaymentMethodsUpdateTo'lovUsuliNominiO'zgartiring")}
          </p>
          <DialogClose />
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Payment Method Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">
              {t("PaymentMethodsUpdateTo'lovUsuliNomi")}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              placeholder="CASH, PAYME, CLICK, UZUM..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
              className="uppercase"
              maxLength={50}
            />
            <p className="text-xs text-gray-500">
              {t("PaymentMethodsUpdateKattaharflarlabilankiritiladi")}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              {t("PaymentMethodsUpdateBekorqilish")}
            </Button>
            <Button type="submit" disabled={isLoading || !name.trim()}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t("PaymentMethodsUpdateYuklanmoqda")}
                </>
              ) : (
                t("PaymentMethodsUpdateYangilash")
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
