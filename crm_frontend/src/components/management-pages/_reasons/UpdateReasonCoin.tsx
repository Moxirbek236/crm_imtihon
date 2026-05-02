import { useMemo, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertCircle, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { ROLESARRAY } from "@/lib/constants";
import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import {
  addReasonSchema,
  type AddReasonFormData,
} from "@/zodSchemas/coinCategorySchema";
import {
  useGetCoinReasonsByBranchQuery,
  useUpdateCoinReasonMutation,
} from "@/features/coin-category/coinReasonApi";
import { eduCoin } from "@/assets";

interface UpdateReasonCoinProps {
  data: any;
}

export default function UpdateReasonCoin({ data }: UpdateReasonCoinProps) {
  const [open, setOpen] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AddReasonFormData>({
    resolver: zodResolver(addReasonSchema),
    mode: "onChange",
    defaultValues: {
      reason_uz: data?.reason_uz || "",
      reason_ru: data?.reason_ru || "",
      reason_en: data?.reason_en || "",
      max_coin: data?.max_coin || 0,
      role: data?.role || [],
      branchId: Array.isArray(data?.branchIds)
        ? data.branchIds
        : [data?.branchIds].filter(Boolean),
    },
  });

  const { data: branches, isLoading: isBranchesLoading } =
    useGetBranchIdNamesQuery("ACTIVE");
  const [updateCoinReason, { isLoading: isUpdating }] =
    useUpdateCoinReasonMutation();

  const {
    data: alreadySelectedBranches,
    isLoading: isSelectedBranchesLoading,
  } = useGetCoinReasonsByBranchQuery(data.id);

  const roles = ROLESARRAY;
  const selectedRoles = watch("role");
  const selectedBranches = watch("branchId");

  // 🔹 Filiallar listi
  const branchOptions = useMemo(
    () =>
      branches?.map((b: any) => ({
        id: b.id,
        name: b.name,
      })) || [],
    [branches]
  );

  // 🔁 Data o‘zgarsa — formni reset qilamiz
  useEffect(() => {
    reset({
      reason_uz: data?.reason_uz || "",
      reason_ru: data?.reason_ru || "",
      reason_en: data?.reason_en || "",
      max_coin: data?.max_coin || 0,
      role: data?.role || [],
      branchId: [],
    });
  }, [data, reset]);

  // 🔹 Tanlangan filiallarni formga o‘rnatish
  useEffect(() => {
    if (alreadySelectedBranches?.data?.length) {
      const selectedIds = alreadySelectedBranches.data.map((b: any) => b.id);
      setValue("branchId", selectedIds, { shouldValidate: true });
    }
  }, [alreadySelectedBranches, setValue]);

  const onSubmit = async (formData: AddReasonFormData) => {
    try {
      setErrorMessage(null);

      const payload = {
        id: data.id,
        body: {
          reason_uz: formData.reason_uz,
          reason_ru: formData.reason_ru,
          reason_en: formData.reason_en,
          max_coin: formData.max_coin,
          role: formData.role,
          type: data.type, // "ADD" yoki "REMOVE"
          branchIds: formData.branchId,
        },
      };

      await updateCoinReason(payload).unwrap();
      toast.success("Sabab muvaffaqiyatli yangilandi");
      setOpen(false);
    } catch (error: any) {
      console.error("xato:", error);
      const message =
        error?.data?.message || error?.message || "Xatolik yuz berdi";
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
      {/* 🔘 OCHISH TUGMASI */}
      <Button variant="ghost" onClick={() => setOpen(true)} className="">
        <Pencil />
      </Button>

      {open && (
        <>
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 transition-all"
          />

          <div className="fixed top-0 right-0 h-screen w-[352px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out overflow-hidden flex flex-col">
            <div className="px-6 py-5 border-b border-gray-200 flex items-start justify-between shrink-0">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Sababni yangilash
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Bu yerda siz sabab ma'lumotlarini o‘zgartirishingiz mumkin.
                </p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col h-full overflow-auto"
            >
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                {/* O'zbekchada nomi */}
                <div>
                  <Label
                    htmlFor="reason_uz"
                    className="block mb-2 text-sm font-semibold"
                  >
                    O'zbekchada nomi
                  </Label>
                  <Input
                    id="reason_uz"
                    type="text"
                    {...register("reason_uz")}
                  />
                  {errors.reason_uz && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.reason_uz.message}
                    </p>
                  )}
                </div>

                {/* Ruscha nomi */}
                <div>
                  <Label
                    htmlFor="reason_ru"
                    className="block mb-2 text-sm font-semibold"
                  >
                    Ruscha nomi
                  </Label>
                  <Input
                    id="reason_ru"
                    type="text"
                    {...register("reason_ru")}
                  />
                  {errors.reason_ru && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.reason_ru.message}
                    </p>
                  )}
                </div>

                {/* Inglizcha nomi */}
                <div>
                  <Label
                    htmlFor="reason_en"
                    className="block mb-2 text-sm font-semibold"
                  >
                    English name
                  </Label>
                  <Input
                    id="reason_en"
                    type="text"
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
                    className="block mb-2 text-sm font-semibold"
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
                      className="pl-12"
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
                        ? "Barchasini o‘chirish"
                        : "Hammasini tanlash"}
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {roles.map((role) => (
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
                </div>

                {/* Filiallar */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-sm font-medium text-gray-900">
                      Sabab mavjud bo‘ladigan filiallar
                    </Label>
                    <button
                      type="button"
                      onClick={handleSelectAllBranches}
                      className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                    >
                      {selectedBranches.length === branchOptions.length
                        ? "Barchasini o‘chirish"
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
                        <div
                          key={branch.id}
                          className="flex items-center space-x-2"
                        >
                          <Checkbox
                            id={`branch-${branch.id}`}
                            checked={selectedBranches.includes(branch.id)}
                            onCheckedChange={() =>
                              handleBranchToggle(branch.id)
                            }
                          />
                          <Label
                            htmlFor={`branch-${branch.id}`}
                            className="text-sm font-normal cursor-pointer text-gray-700"
                          >
                            {branch.name}
                          </Label>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Xatolik xabari */}
                {errorMessage && (
                  <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start gap-2 mt-2">
                    <AlertCircle size={16} className="mt-[2px]" />
                    <span>{errorMessage}</span>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  onClick={() => setOpen(false)}
                  disabled={isUpdating}
                  variant="outline"
                >
                  Bekor qilish
                </Button>

                <Button
                  type="submit"
                  disabled={isUpdating}
                  className="bg-[#7F56D9] hover:bg-[#6E46C9] text-white"
                >
                  {isUpdating ? "Yangilanmoqda..." : "Yangilash"}
                </Button>
              </div>
            </form>
          </div>
        </>
      )}
    </>
  );
}
