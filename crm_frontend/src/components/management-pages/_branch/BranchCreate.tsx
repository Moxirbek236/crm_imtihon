import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import { useCreateBranchMutation } from "@/features/branchs/branchApi";
import {
  BranchCreateSchema,
  type BranchCreateInput,
} from "@/zodSchemas/branchSchema";
import { PatternFormat } from "react-number-format";
import PhoneInput, { cleanPhoneNumber } from "@/components/customUI/PhoneInput";

export default function BranchCreate() {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createBranch, { isLoading }] = useCreateBranchMutation();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<BranchCreateInput>({
    resolver: zodResolver(BranchCreateSchema),
  });

  const handleClose = () => setOpen(false);

  const onSubmit = async (values: BranchCreateInput) => {
    try {
      setErrorMessage(null); // eski xabarni tozalaymiz      
      const cleanPhone = cleanPhoneNumber(values.phone);
      await createBranch({
        name: values.name,
        phone: cleanPhone,
        address: values.address,
      }).unwrap();
      toast.success("Filial muvaffaqiyatli qo‘shildi ✅");
      reset();
      handleClose();
    } catch (error) {
      console.error("Branch yaratishda xato:", error);

      const message =
        error?.data?.message || error?.message || "xatolik yuz berdi";

      // Toast va form ichida chiqaramiz
      toast.error(message);
      setErrorMessage(message);
    }
  };

  return (
    <>
      {/* 🔹 Modalni ochuvchi tugma */}
      <Button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 h-10 rounded-lg"
      >
        <Plus color="white" />
        Filial qo‘shish
      </Button>

      {/* 🔹 Qoraytirilgan fon */}
      {open && <div onClick={handleClose} className="fixed inset-0  z-40" />}

      {/* 🔹 O‘ng tomondan chiqadigan modal */}
      <div
        className={`fixed top-0 h-screen w-[360px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[480px]"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="px-6 pt-5 flex items-start justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Filial qo‘shish
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-700 text-xl leading-none"
            >
              ×
            </button>
          </div>

          {/* Form content */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="p-6 flex-1 overflow-y-auto space-y-4"
          >
            {/* Nomi */}
            <div>
              <Label htmlFor="name" className="block mb-2">
                Nomi <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Masalan: Educoin"
                {...register("name")}
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.name.message}
                </p>
              )}
            </div>

            {/* Telefon */}
            <PhoneInput
              control={control}
              name="phone"
              label="Telefon raqam"
              required
              error={errors.phone}
            />

            {/* Manzil */}
            <div>
              <Label htmlFor="address" className="block mb-2">
                Manzil <span className="text-red-500">*</span>
              </Label>
              <Input
                id="address"
                type="text"
                placeholder="Toshkent sh., Chilonzor"
                {...register("address")}
                className={errors.address ? "border-red-500" : ""}
              />
              {errors.address && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.address.message}
                </p>
              )}
            </div>

            {errorMessage && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle size={12} />
                {errorMessage}
              </p>
            )}

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3 mt-6">
              <Button
                type="button"
                onClick={handleClose}
                variant="outline"
                className="px-5 py-2.5 text-sm font-medium"
              >
                Bekor qilish
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="px-5 py-2.5 text-sm font-medium bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400"
              >
                {isLoading ? "Yaratilmoqda..." : "Saqlash"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
