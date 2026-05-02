"use client";

import type React from "react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/customUI/DatePicker";
import { useAuth } from "@/contexts/AuthContext";
import {
  useCreateCostMutation,
  useGetMonthsQuery,
  useGetPaymentMethodsQuery,
  useGetPaymentCostCategoriesQuery,
} from "@/features/payment/paymentApi";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface AddExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function AddExpenseModal({
  open,
  onOpenChange,
  onSuccess,
}: AddExpenseModalProps) {
  const { branchId, userId } = useAuth();
  const [createCost, { isLoading: isCreating }] = useCreateCostMutation();

  // Fetch months, payment methods, and payment cost categories
  const { data: monthsData } = useGetMonthsQuery();
  const { data: paymentMethodsData } = useGetPaymentMethodsQuery({
    branchId: branchId!,
  });
  const { data: paymentCostCategoriesData } = useGetPaymentCostCategoriesQuery(
    {
      branchId: branchId!,
    },
    { skip: !branchId }
  );

  const months = monthsData?.data || [];
  const paymentMethods =
    paymentMethodsData?.data?.filter((m) => m.status === "ACTIVE") || [];
  const paymentCostCategories = paymentCostCategoriesData?.data || [];

  const [formData, setFormData] = useState({
    title: "",
    recipient: "",
    monthId: "",
    costDate: new Date(),
    amount: "",
    paymentMethodId: "",
    paymentCostId: "",
    description: "",
  });

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      setFormData({
        title: "",
        recipient: "",
        monthId: "",
        costDate: new Date(),
        amount: "",
        paymentMethodId: "",
        paymentCostId: "",
        description: "",
      });
    }
  }, [open]);

  // Format date to YYYY-MM-DD
  const formatDateToYYYYMMDD = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return date.toISOString();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!branchId || !userId) {
      toast.error("Filial ma'lumotlari topilmadi");
      return;
    }

    if (
      !formData.title ||
      !formData.recipient ||
      !formData.monthId ||
      !formData.amount ||
      !formData.paymentMethodId ||
      !formData.paymentCostId
    ) {
      toast.error("Iltimos, barcha majburiy maydonlarni to'ldiring");
      return;
    }

    const numericAmount = parseFloat(formData.amount.replace(/,/g, ""));
    if (isNaN(numericAmount) || numericAmount <= 0) {
      toast.error("Iltimos, to'g'ri summa kiriting");
      return;
    }

    try {
      const costData = {
        title: formData.title,
        recipient: formData.recipient,
        monthId: parseInt(formData.monthId),
        paymentCostId: parseInt(formData.paymentCostId),
        branchId: branchId,
        paymentMethodId: parseInt(formData.paymentMethodId),
        costDate: formatDateToYYYYMMDD(formData.costDate).toString(),
        amount: numericAmount,
        description: formData.description || undefined,
      };

      await createCost(costData).unwrap();
      toast.success("Xarajat muvaffaqiyatli qo'shildi");
      onSuccess?.();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Cost creation error:", error);
      toast.error(
        error?.data?.message || "Xarajat qo'shishda xatolik yuz berdi"
      );
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.startsWith("0")) value = value.replace(/^0+/, "");
    const formatted = value.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    setFormData({ ...formData, amount: formatted });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Yangi xarajat qo'shish</DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Xarajat ma'lumotlarini kiriting
          </p>
          <DialogClose />
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Sarlavha (Title) */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium">
              Sarlavha <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              placeholder="Xarajat nomini kiriting"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
            />
          </div>

          {/* Oluvchi (Recipient) */}
          <div className="space-y-2">
            <Label htmlFor="recipient" className="text-sm font-medium">
              Oluvchi <span className="text-red-500">*</span>
            </Label>
            <Input
              id="recipient"
              placeholder="Kim oldi?"
              value={formData.recipient}
              onChange={(e) =>
                setFormData({ ...formData, recipient: e.target.value })
              }
              required
            />
          </div>
          {/* Summa (Amount) */}
          <div className="space-y-2">
            <Label htmlFor="amount" className="text-sm font-medium">
              Summa <span className="text-red-500">*</span>
            </Label>
            <Input
              id="amount"
              placeholder="Summani kiriting"
              value={formData.amount}
              onChange={handleAmountChange}
              required
            />
          </div>
          <div className="flex items-center gap-10 w-full">
            {/* Oyni tanlang (Month) */}
            <div className="w-[50%]">
              <Label htmlFor="month" className="text-sm font-medium">
                Qaysi oyni to'lovidan <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.monthId}
                onValueChange={(value) =>
                  setFormData({ ...formData, monthId: value })
                }>
                <SelectTrigger className="w-full" id="month">
                  <SelectValue placeholder="Oyni tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month: any) => (
                    <SelectItem key={month.id} value={String(month.id)}>
                      {month.name_uz || month.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-[50%]">
              <Label htmlFor="date" className="text-sm font-medium">
                Sana <span className="text-red-500">*</span>
              </Label>
              <DatePicker
                value={formData.costDate}
                onChange={(date) =>
                  date && setFormData({ ...formData, costDate: date })
                }
                disableFuture={true}
              />
            </div>
          </div>
          {/* Sana (Date) */}

          {/* To'lov usuli (Payment Method) */}
          <div className="flex items-center gap-10 w-full">
            <div className=" w-full">
              <Label htmlFor="paymentMethod" className="text-sm font-medium">
                To'lov usuli <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.paymentMethodId}
                onValueChange={(value) =>
                  setFormData({ ...formData, paymentMethodId: value })
                }>
                <SelectTrigger className="w-full" id="paymentMethod">
                  <SelectValue placeholder="To'lov usulini tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((method) => (
                    <SelectItem key={method.id} value={String(method.id)}>
                      {method.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Xarajat turi (Payment Cost Category) */}
            <div className=" w-full">
              <Label htmlFor="paymentCost" className="text-sm font-medium">
                Xarajat turi <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.paymentCostId}
                onValueChange={(value) =>
                  setFormData({ ...formData, paymentCostId: value })
                }>
                <SelectTrigger className="w-full" id="paymentCost">
                  <SelectValue placeholder="Xarajat turini tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {paymentCostCategories.length > 0 ? (
                    paymentCostCategories.map((category) => (
                      <SelectItem key={category.id} value={String(category.id)}>
                        {category.name}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                      Kategoriyalar topilmadi
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          {/* Izoh (Description) */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">
              Izoh (ixtiyoriy)
            </Label>
            <Textarea
              id="description"
              placeholder="Izoh qoldiring..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="min-h-24"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isCreating}>
              Bekor qilish
            </Button>
            <Button
              type="submit"
              disabled={isCreating}
              className="bg-purple-600 hover:bg-purple-700 text-white">
              {isCreating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saqlanmoqda...
                </>
              ) : (
                "Saqlash"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
