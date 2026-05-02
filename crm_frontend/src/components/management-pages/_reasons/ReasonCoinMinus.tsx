import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertCircle, X } from "lucide-react";
import { toast } from "sonner";
import { ROLESARRAY } from "@/lib/constants";
import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import {
  removeReasonSchema,
  type RemoveReasonFormData,
} from "@/zodSchemas/coinCategorySchema";
import { Button } from "@/components/ui/button";
import { useCreateMinusReasonMutation } from "@/features/coin-category/coinReasonApi";
import { eduCoin } from "@/assets";

interface ReasonCoinMinusProps {
  onClose: () => void;
}

export default function ReasonCoinMinus({ onClose }: ReasonCoinMinusProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<RemoveReasonFormData>({
    resolver: zodResolver(removeReasonSchema),
    mode: "onChange",
    defaultValues: {
      reason_uz: "",
      reason_ru: "",
      reason_en: "",
      max_coin: 0,
      role: [],
      branchId: [],
    },
  });

  const { data: branches, isLoading: isBranchesLoading } =
    useGetBranchIdNamesQuery("ACTIVE");
  const [createMinusReason, { isLoading: isCreating }] =
    useCreateMinusReasonMutation();

  const roles = ROLESARRAY;
  const selectedRoles = watch("role");
  const selectedBranches = watch("branchId");

  // 🔹 Filiallar listini yaratish
  const branchOptions = useMemo(
    () => branches?.map((b: any) => ({ id: b.id, name: b.name })) || [],
    [branches]
  );

  const onSubmit = async (data: RemoveReasonFormData) => {
    try {
      setErrorMessage(null); // eski xabarni tozalaymiz
      await createMinusReason(data).unwrap();
      toast.success("Sabab muvaffaqiyatli qo'shildi");
      onClose();
    } catch (error: any) {
      console.error(" xato:", error);

      const message =
        error?.data?.message || error?.message || " xatolik yuz berdi";

      // Toast va form ichida chiqaramiz
      toast.error(message);
      setErrorMessage(message);
    }
  };

  const handleSelectAllRoles = () => {
    const allSelected = selectedRoles.length === roles.length;
    setValue("role", allSelected ? [] : [...roles], { shouldValidate: true });
  };

  const handleSelectAllBranches = () => {
    const allSelected = selectedBranches.length === branchOptions.length;
    setValue("branchId", allSelected ? [] : branchOptions.map((b) => b.id), {
      shouldValidate: true,
    });
  };

  const handleRoleToggle = (role: string) => {
    const updated = selectedRoles.includes(role)
      ? selectedRoles.filter((r) => r !== role)
      : [...selectedRoles, role];
    setValue("role", updated, { shouldValidate: true });
  };

  const handleBranchToggle = (branchId: number) => {
    const updated = selectedBranches.includes(branchId)
      ? selectedBranches.filter((b) => b !== branchId)
      : [...selectedBranches, branchId];
    setValue("branchId", updated, { shouldValidate: true });
  };

  return (
    <>
      <div onClick={onClose} className="fixed inset-0 z-40 transition-all" />

      <div className="fixed top-0 right-0 h-screen w-[352px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out overflow-hidden flex flex-col">
        <div className="px-6 py-5 border-b border-gray-200 flex items-start justify-between shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Coin ayirish sababi
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Bu yerda siz yangi sabab qo'shishingiz mumkin.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col h-full"
        >
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* O'zbekchada nomi */}
            <div>
              <Label
                htmlFor="reason_uz"
                className="block mb-2 text-[14px] font-semibold text-[#181D27] font-[Nunito]"
              >
                O'zbekchada nomi
              </Label>
              <Input
                id="reason_uz"
                type="text"
                placeholder="Odobsizligi uchun..."
                className="h-11"
                {...register("reason_uz")}
              />
              {errors.reason_uz && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.reason_uz.message}
                </p>
              )}
            </div>

            {/* Russiyada nomi */}
            <div>
              <Label
                htmlFor="reason_ru"
                className="block mb-2 text-[14px] font-semibold text-[#181D27] font-[Nunito]"
              >
                Название на Русском
              </Label>
              <Input
                id="reason_ru"
                type="text"
                placeholder="За невежливое поведение..."
                className="h-11"
                {...register("reason_ru")}
              />
              {errors.reason_ru && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.reason_ru.message}
                </p>
              )}
            </div>

            {/* Englishda nomi */}
            <div>
              <Label
                htmlFor="reason_en"
                className="block mb-2 text-[14px] font-semibold text-[#181D27] font-[Nunito]"
              >
                Name in English
              </Label>
              <Input
                id="reason_en"
                type="text"
                placeholder="For rude behavior..."
                className="h-11"
                {...register("reason_en")}
              />
              {errors.reason_en && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.reason_en.message}
                </p>
              )}
            </div>

            {/* Coin miqdori */}
            <div>
              <Label
                htmlFor="max_coin"
                className="block mb-2 text-[14px] font-semibold text-[#181D27] font-[Nunito]"
              >
                Coin miqdori
              </Label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2">
                  <img src={eduCoin} className="w-[20px] h-[20px]" alt="coin" />
                </span>
                <Input
                  id="max_coin"
                  type="number"
                  placeholder="0"
                  className="h-11 pl-12 text-[#D92D20] font-nunito text-[16px] font-normal leading-[24px]"
                  {...register("max_coin", { valueAsNumber: true })}
                />
              </div>
              {errors.max_coin && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.max_coin.message}
                </p>
              )}
            </div>

            {/* Rollar */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-sm font-medium text-gray-900">
                  Sabab mavjud bo'ladigan rollar
                </Label>
                <button
                  type="button"
                  onClick={handleSelectAllRoles}
                  className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                >
                  {selectedRoles.length === roles.length
                    ? "Barchasini o'chirish"
                    : "Hammasini tanlash"}
                </button>
              </div>
              <div className="space-y-2.5">
                {roles.map((role) => (
                  <label
                    key={role}
                    className="flex items-center space-x-2 cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedRoles.includes(role)}
                      onCheckedChange={() => handleRoleToggle(role)}
                    />
                    <span className="text-sm font-normal text-gray-700">
                      {role}
                    </span>
                  </label>
                ))}
              </div>
              {errors.role && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.role.message}
                </p>
              )}
            </div>

            {/* Filiallar */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-sm font-medium text-gray-900">
                  Sabab mavjud bo'ladigan filiallar
                </Label>
                <button
                  type="button"
                  onClick={handleSelectAllBranches}
                  className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                >
                  {selectedBranches.length === branchOptions.length
                    ? "Barchasini o'chirish"
                    : "Hammasini tanlash"}
                </button>
              </div>
              <div className="space-y-2.5">
                {isBranchesLoading ? (
                  <p className="text-sm text-gray-500">
                    Filiallar yuklanmoqda...
                  </p>
                ) : (
                  branchOptions.map((branch) => (
                    <label
                      key={branch.id}
                      className="flex items-center space-x-2 cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedBranches.includes(branch.id)}
                        onCheckedChange={() => handleBranchToggle(branch.id)}
                      />
                      <span className="text-sm font-normal text-gray-700">
                        {branch.name}
                      </span>
                    </label>
                  ))
                )}
              </div>
              {errors.branchId && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.branchId.message}
                </p>
              )}
            </div>

            {errorMessage && (
              <div className="">
                <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start 		gap-2 mt-2">
                  <AlertCircle size={16} className="mt-[2px]" />
                  <span>{errorMessage}</span>
                </div>
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3 shrink-0">
            <Button
              variant="outline"
              type="button"
              onClick={onClose}
              disabled={isCreating}
              className="px-4 py-2.5 text-sm font-semibold text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              Bekor qilish
            </Button>

            <Button
              type="submit"
              disabled={!isValid || isCreating}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#D92D20] border border-[#D92D20] rounded-lg hover:bg-[#B42318] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isCreating ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </div>

          <div className="h-40"></div>
        </form>
      </div>
    </>
  );
}
