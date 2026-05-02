"use client";

import { useState } from "react";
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
import { useCreatePaymentMethodMutation } from "@/features/payment/paymentApi";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

interface PaymentMethodsCreateProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PaymentMethodsCreate({
  open,
  onOpenChange,
}: PaymentMethodsCreateProps) {
  const { t } = useTranslation();
  const { branchId } = useAuth();
  const [name, setName] = useState("");

  const [createPaymentMethod, { isLoading }] = useCreatePaymentMethodMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error(t("PaymentMethodsCreateTo'lovusulinominikiriting"));
      return;
    }

    try {
      await createPaymentMethod({
        name: name.trim().toUpperCase(),
        branchId,
      }).unwrap();

      toast.success(t("PaymentMethodsCreateTo'lovusulimuvaqqiyatliqoshildi"));
      setName("");
      onOpenChange(false);
    } catch (error: any) {
      console.error("Create payment method error:", error);
      toast.error(
        error?.data?.message ||
          t("PaymentMethodsCreateTo'lovusuliniqo'shishdaxatolikyuzberdi"),
      );
    }
  };

  const handleClose = () => {
    setName("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {t("PaymentMethodsCreateYangiTo'lovusuliniqo'shish")}
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {t("PaymentMethodsCreateYangiTo'lovusuliniqo'shing")}
          </p>
          <DialogClose />
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Payment Method Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">
              {t("PaymentMethodsCreateTo'lovusulinomi")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              placeholder={t("PaymentMethodsCreatePlaceholder")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
              className="uppercase"
              maxLength={50}
            />
            <p className="text-xs text-gray-500">
              {t("PaymentMethodsCreateKattaharflarlabilankiritiladi")}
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
              {t("PaymentMethodsCreateBekorqilish")}
            </Button>
            <Button type="submit" disabled={isLoading || !name.trim()}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t("PaymentMethodsCreateYuklanmoqda")}
                </>
              ) : (
                t("PaymentMethodsCreateQoshish")
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
