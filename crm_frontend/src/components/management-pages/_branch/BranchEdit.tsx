import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Pencel from "../../svg/Pencel";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { AlertCircle } from "lucide-react";
import { z } from "zod";
import { BranchSchema } from "@/zodSchemas/branchSchema";
import { useUpdateBranchMutation } from "@/features/branchs/branchApi";
import PhoneInput, {
  formatPhoneNumber,
  cleanPhoneNumber,
} from "@/components/customUI/PhoneInput";
import { toast } from "sonner";

type BranchFormData = z.infer<typeof BranchSchema>;

interface BranchEditProps {
  branchId: number;
  currentName: string;
  currentPhone: string;
  currentAddress: string;
}

export default function BranchEdit({
  branchId,
  currentName,
  currentPhone,
  currentAddress,
}: BranchEditProps) {
  const [open, setOpen] = useState(false);
  const [updateBranch, { isLoading }] = useUpdateBranchMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // ✅ Form setup with Zod validation
  const form = useForm<BranchFormData>({
    resolver: zodResolver(BranchSchema),
    defaultValues: {
      id: branchId,
      name: currentName,
      phone: formatPhoneNumber(currentPhone), // 👉 Formatlash
      address: currentAddress,
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = form;

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const onSubmit = async (data: BranchFormData) => {
    setErrorMessage(null); // eski xabarni tozalaymiz
    try {
      const cleanPhone = cleanPhoneNumber(data.phone);
      await updateBranch({
        id: branchId,
        data: {
          name: data.name,
          phone: cleanPhone,
          address: data.address,
        },
      }).unwrap();

      toast.success("Filial ma'lumotlari yangilandi");
      handleClose();
    } catch (error) {
      console.error(" xato:", error);

      const message =
        error?.data?.message || error?.message || " xatolik yuz berdi";

      // Toast va form ichida chiqaramiz
      toast.error(message);
      setErrorMessage(message);
    }
  };

  return (
    <>
      {/* ✏️ Edit tugmasi */}
      <button onClick={handleOpen} className="text-[black]">
        <Pencel color={"#475467"} />
      </button>

      {/* Fon overlay */}
      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      {/* Modal oyna */}
      <div
        className={`fixed top-0 h-screen w-[352px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[480px]"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="px-6 pt-5 flex items-start justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Filialni tahrirlash
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-700 text-xl leading-none"
            >
              ×
            </button>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="p-6 flex-1 overflow-y-auto space-y-4"
          >
            {/* Filial nomi */}
            <div>
              <Label htmlFor="name" className="block mb-2">
                Nomi <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Masalan: Chilonzor filiali"
                {...register("name")}
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Telefon */}

            <PhoneInput
              control={control}
              name="phone"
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
                placeholder="Masalan: Chilonzor 10-kvartal"
                {...register("address")}
                className={errors.address ? "border-red-500" : ""}
              />
              {errors.address && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.address.message}
                </p>
              )}
            </div>

            {errorMessage && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle size={12} />
                {errorMessage}
              </p>
            )}

            {/* Tugmalar */}
            <div className="pt-6 border-t border-gray-200 flex items-center justify-end gap-3">
              <Button
                onClick={handleClose}
                type="button"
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
                {isLoading ? "Yangilanmoqda..." : "Saqlash"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
