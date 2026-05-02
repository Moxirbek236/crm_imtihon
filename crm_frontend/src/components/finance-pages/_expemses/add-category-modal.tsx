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
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useCreatePaymentCostCategoryMutation } from "@/features/payment/paymentApi";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useGetProfileQuery } from "@/features/user/userApi";

interface AddCategoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function AddCategoryModal({
  open,
  onOpenChange,
  onSuccess,
}: AddCategoryModalProps) {
  const { branchId } = useAuth();
  const [createCategory, { isLoading: isCreating }] =
    useCreatePaymentCostCategoryMutation();
  const [categoryName, setCategoryName] = useState("");
  const { data: user } = useGetProfileQuery();
  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      setCategoryName("");
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!branchId) {
      toast.error("Filial ma'lumotlari topilmadi");
      return;
    }

    if (!categoryName.trim()) {
      toast.error("Iltimos, kategoriya nomini kiriting");
      return;
    }

    try {
      await createCategory({
        name: categoryName.trim(),
        branchId: branchId,
      }).unwrap();
      toast.success("Kategoriya muvaffaqiyatli qo'shildi");
      onSuccess?.();
      onOpenChange(false);
      setCategoryName("");
    } catch (error: any) {
      console.error("Category creation error:", error);
      toast.error(
        error?.data?.message || "Kategoriya qo'shishda xatolik yuz berdi"
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        {user.role !== "STUDENT" && (
          <DialogHeader>
            <DialogTitle>Yangi kategoriya qo'shish</DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Xarajat kategoriyasi nomini kiriting
            </p>
            <DialogClose />
          </DialogHeader>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Category Name */}
          <div className="space-y-2">
            <Label htmlFor="categoryName" className="text-sm font-medium">
              Kategoriya nomi <span className="text-red-500">*</span>
            </Label>
            <Input
              id="categoryName"
              placeholder="Kategoriya nomini kiriting"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              required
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
