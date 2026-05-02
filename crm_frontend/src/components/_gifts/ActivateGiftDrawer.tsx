import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { X, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { eduCoin } from "@/assets";
import { z } from "zod";
import { useUnarchiveProductMutation } from "@/features/gifts/giftApi";
import { useCounterStore } from "@/zustandStore/store";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

// Zod schema - integer va positive number validation
const activateGiftSchema = z.object({
  price: z
    .string()
    .min(1, "Narxni kiriting")
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: "Narx musbat raqam bo'lishi kerak",
    })
    .refine((val) => Number.isInteger(Number(val)), {
      message: "Narx butun son bo'lishi kerak",
    }),
  amount: z
    .string()
    .min(1, "Sonini kiriting")
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: "Soni musbat raqam bo'lishi kerak",
    })
    .refine((val) => Number.isInteger(Number(val)), {
      message: "Soni butun son bo'lishi kerak",
    }),
});

type ActivateGiftFormData = z.infer<typeof activateGiftSchema>;

interface ActivateGiftDrawerProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  productId: number;
}

export default function ActivateGiftDrawer({
  open,
  setOpen,
  productId,
}: ActivateGiftDrawerProps) {
  const { increment } = useCounterStore();
  const { status } = useAuth();
  const ROLESARRAY =
    status === "CENTER"
      ? ["TEACHER", "STUDENT"]
      : ["TEACHER", "SCHOOL_STUDENT"];
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { t } = useTranslation();

  const [unarchiveProduct, { isLoading }] = useUnarchiveProductMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ActivateGiftFormData>({
    resolver: zodResolver(activateGiftSchema),
    defaultValues: {
      price: "",
      amount: "",
    },
  });

  const handleRoleToggle = (role: string) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role],
    );
  };

  const handleSelectAllRoles = () => {
    if (selectedRoles.length === ROLESARRAY.length) {
      setSelectedRoles([]);
    } else {
      setSelectedRoles([...ROLESARRAY]);
    }
  };

  const handleClose = () => {
    setOpen(false);
    reset();
    setSelectedRoles([]);
    setErrorMessage(null);
  };

  const onSubmit = async (data: ActivateGiftFormData) => {
    if (selectedRoles.length === 0) {
      toast.error(t("GiftsActivateError"));
      return;
    }

    try {
      setErrorMessage(null);

      // JSON formatda yuborish
      const requestBody = {
        price: parseInt(data.price, 10),
        amount: parseInt(data.amount, 10),
        roles: selectedRoles,
      };

      await unarchiveProduct({ id: productId, body: requestBody }).unwrap();

      increment();
      toast.success(t("GiftsActivateSuccess"));
      handleClose();
    } catch (error: any) {
      console.error("xato:", error);

      let message = t("GiftsActivateError");

      // API error messages
      if (error?.data?.message) {
        if (Array.isArray(error.data.message)) {
          message = error.data.message.join(", ");
        } else {
          message = error.data.message;
        }
      } else if (error?.message) {
        message = error.message;
      }

      toast.error(message);
      setErrorMessage(message);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmit(onSubmit)(e);
  };

  return (
    <>
      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[370px] bg-white shadow-2xl !z-50 transition-all duration-300 overflow-hidden ${
          open ? "right-0" : "-right-[450px]"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-start">
            <div>
              <h2 className="text-lg font-semibold">
                {t("GiftsActiveSovg'aniqaytarish")}
              </h2>
              <p className="text-sm text-gray-600">{t("GiftsActiveBuyerda")}</p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Narxi */}
            <div>
              <Label className="text-sm font-medium block mb-2">
                {t("GiftsActiveNarxi")}
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-2.5">
                  <img src={eduCoin} className="w-[20px] h-[20px]" alt="" />
                </span>
                <Input
                  type="number"
                  step="1"
                  min="1"
                  {...register("price")}
                  placeholder="0"
                  className="pl-9"
                />
              </div>
              {errors.price && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.price.message}
                </p>
              )}
            </div>

            {/* Sovg'alar soni */}
            <div>
              <Label className="text-sm font-medium block mb-2">
                {t("GiftsActiveSovg'alarSoni")}
              </Label>
              <Input
                type="number"
                step="1"
                min="1"
                {...register("amount")}
                placeholder="0"
                className={errors.amount ? "border-red-500" : ""}
              />
              {errors.amount && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.amount.message}
                </p>
              )}
            </div>

            {/* Rollar */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-sm font-medium text-gray-900">
                  {t("GiftsActiveSovg'amavjudbo'ladiganRollar")}{" "}
                  <span className="text-red-500">*</span>
                </Label>
                <button
                  type="button"
                  onClick={handleSelectAllRoles}
                  className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                >
                  {selectedRoles.length === ROLESARRAY.length
                    ? t("GiftsActiveBarchasiniO'chirish")
                    : t("GiftsActiveHammasiniTanlash")}
                </button>
              </div>
              <div className="space-y-2.5 border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-[280px] overflow-y-auto">
                {ROLESARRAY.map((role) => (
                  <div key={role} className="flex items-center space-x-2">
                    <Checkbox
                      id={`role-${role}`}
                      checked={selectedRoles.includes(role)}
                      onCheckedChange={() => handleRoleToggle(role)}
                    />
                    <Label
                      htmlFor={`role-${role}`}
                      className="text-sm font-normal cursor-pointer text-gray-700"
                    >
                      {role}
                    </Label>
                  </div>
                ))}
              </div>
              {selectedRoles.length === 0 && (
                <p className="text-red-500 text-sm mt-1">
                  {t("GiftsActiveHechbolmagandabittaroltanlang")}
                </p>
              )}
            </div>

            {errorMessage && (
              <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start gap-2">
                <AlertCircle size={16} className="mt-[2px] flex-shrink-0" />
                <span className="break-words">{errorMessage}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="px-4 py-2.5 text-sm font-semibold"
            >
              {t("GiftsActiveBekorqilish")}
            </Button>
            <Button
              onClick={handleFormSubmit}
              disabled={isLoading}
              className="px-4 py-2.5 text-sm font-semibold bg-purple-600 text-white hover:bg-purple-700"
            >
              {isLoading
                ? t("GiftsActiveQaytarilmoqda")
                : t("GiftsActiveQaytarish")}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
