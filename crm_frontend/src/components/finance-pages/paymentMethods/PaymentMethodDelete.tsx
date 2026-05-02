"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { toast } from "sonner";
import { useDeletePaymentMethodMutation } from "@/features/payment/paymentApi";
import { useTranslation } from "react-i18next";

interface PaymentMethodDeleteProps {
  open: boolean;
  onClose: () => void;
  paymentMethodId: number | null;
  paymentMethodName: string;
  onSuccess?: () => void;
}

export function PaymentMethodDelete({
  open,
  onClose,
  paymentMethodId,
  paymentMethodName,
  onSuccess,
}: PaymentMethodDeleteProps) {
  const [show, setShow] = useState(false);
  const { t } = useTranslation();
  const [deletePaymentMethod, { isLoading }] = useDeletePaymentMethodMutation();

  useEffect(() => {
    if (open) {
      setShow(true);
    } else {
      setShow(false);
    }
  }, [open]);

  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) =>
      e.key === "Escape" && handleClose();
    if (open) document.addEventListener("keydown", closeOnEsc);
    return () => document.removeEventListener("keydown", closeOnEsc);
  }, [open]);

  const handleClose = () => {
    setShow(false);
    setTimeout(() => onClose(), 300);
  };

  const handleDelete = async () => {
    if (!paymentMethodId) return;

    try {
      await deletePaymentMethod({ id: paymentMethodId }).unwrap();
      toast.success(
        t("PaymentMethodDeleteTo'lovusulimuvaffaqiyatlio'chirildi"),
      );
      handleClose();
      onSuccess?.();
    } catch (error: any) {
      console.error("Delete error:", error);
      toast.error(
        error?.data?.message ||
          t("PaymentMethodDeleteTo'lovusulinio'chirishdaxatolikyuzberdi"),
      );
    }
  };

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      {/* Overlay */}
      <div
        onClick={handleClose}
        className={`absolute inset-0 bg-[#0C111D] transition-opacity duration-300 ${
          show ? "opacity-40" : "opacity-0"
        }`}
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative bg-white rounded-xl shadow-lg max-w-[420px] w-full h-[260px] p-6 transform transition-all duration-300 ${
          show
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 -translate-y-4"
        }`}
      >
        <img
          className="absolute top-[5px] left-[5px] w-[200px]"
          src={DeleteLogo}
          alt="Delete Logo"
        />

        <div className="flex justify-between items-start mb-4">
          <div className="gap-3">
            <div className="w-12 h-12 mb-[20px] rounded-full bg-red-100 flex items-center justify-center">
              <Trash2 size={24} className="text-red-600" />
            </div>
            <div>
              <h2 className="text-lg text-black mb-[5px] font-semibold">
                {t("PaymentMethodDeleteTo'lovusulinio'chirish")}
              </h2>
              <p className="text-sm text-gray-500">
                {t("PaymentMethodDeleteRostdanham")}{" "}
                <span className="font-medium text-black underline">
                  "{paymentMethodName}"
                </span>{" "}
                {t("PaymentMethodDeleteTo'lovusulinio'chirish")}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex justify-between gap-3 mt-6">
          <Button
            onClick={handleClose}
            variant="outline"
            disabled={isLoading}
            className="border rounded-[10px] px-4 py-2.5 text-sm font-semibold text-gray-700 w-[150px] h-[44px] hover:bg-gray-50"
          >
            {t("PaymentMethodDeleteBekorqilish")}
          </Button>

          <Button
            onClick={handleDelete}
            disabled={isLoading}
            className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-red-600 hover:bg-red-700 shadow disabled:opacity-50"
          >
            {isLoading
              ? t("PaymentMethodDeleteO'chirilmoqda")
              : t("PaymentMethodDeleteO'chirish")}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
