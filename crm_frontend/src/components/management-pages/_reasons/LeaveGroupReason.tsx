import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { X, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { ROLESARRAY } from "@/lib/constants";
import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import {
  useCreateFreezReasonMutation,
  useLeaveStudentReasonMutation,
} from "@/features/reasons/reasonApi";

// --- Schema ---
const leaveReasonSchema = z.object({
  name_uz: z.string().min(1, "O‘zbekcha nom kiritish majburiy"),
  name_ru: z.string().min(1, "Ruscha nom kiritish majburiy"),
  name_en: z.string().min(1, "Inglizcha nom kiritish majburiy"),
  role: z.array(z.string()).min(1, "Kamida bitta rol tanlanishi kerak"),
  branchId: z.array(z.number()).min(1, "Kamida bitta filial tanlanishi kerak"),
});

type LeaveReasonFormData = z.infer<typeof leaveReasonSchema>;

interface FreezeStudentProps {
  onClose: () => void;
}

export default function LeaveGroupReason({ onClose }: FreezeStudentProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<LeaveReasonFormData>({
    resolver: zodResolver(leaveReasonSchema),
    mode: "onChange",
    defaultValues: {
      name_uz: "",
      name_ru: "",
      name_en: "",
      role: [],
      branchId: [],
    },
  });

  const { data: branches, isLoading: isBranchesLoading } =
    useGetBranchIdNamesQuery("ACTIVE");

  const [leaveStudentReason, { isLoading: isCreating }] =
    useLeaveStudentReasonMutation();

  const roles = ROLESARRAY;
  const selectedRoles = watch("role");
  const selectedBranches = watch("branchId");

  const branchOptions = useMemo(
    () => branches?.map((b: any) => ({ id: b.id, name: b.name })) || [],
    [branches]
  );

  // --- Submit ---
  const onSubmit = async (data: LeaveReasonFormData) => {
    try {
      setErrorMessage(null);
      await leaveStudentReason({ ...data }).unwrap();
      toast.success("Muzlatish sababi muvaffaqiyatli qo‘shildi");
      onClose();
    } catch (error: any) {
      const message =
        error?.data?.message || error?.message || "Xatolik yuz berdi";
      toast.error(message);
      setErrorMessage(message);
    }
  };

  // --- Checkbox funksiyalar ---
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
      <div className="fixed top-0 right-0 h-screen w-[360px] bg-white shadow-2xl z-50 flex flex-col">
        <div className="px-6 py-5 border-b border-gray-200 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Talabani guruhdan yoki sinfdan chiqarish sababi
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Bu yerda siz guruhdan yoki sinfdan chiqarish sababi qo‘shishingiz mumkin.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col h-full overflow-auto">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Name fields */}
            {["uz", "ru", "en"].map((lang) => (
              <div key={lang}>
                <Label
                  htmlFor={`name_${lang}`}
                  className="block mb-2 text-sm font-semibold text-gray-900">
                  {lang === "uz"
                    ? "O‘zbekcha nom"
                    : lang === "ru"
                    ? "Ruscha nom"
                    : "Inglizcha nom"}
                </Label>
                <Input
                  id={`name_${lang}`}
                  type="text"
                  placeholder={
                    lang === "uz"
                      ? "Masalan: To‘lovni kechiktirdi"
                      : lang === "ru"
                      ? "Например: Задержал оплату"
                      : "E.g.: Delayed payment"
                  }
                  {...register(`name_${lang}` as any)}
                  className="h-11"
                />
                {errors[`name_${lang}` as keyof typeof errors] && (
                  <p className="text-red-500 text-sm mt-1">
                    {
                      errors[`name_${lang}` as keyof typeof errors]
                        ?.message as string
                    }
                  </p>
                )}
              </div>
            ))}

            {/* Roles */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-sm font-medium text-gray-900">
                  Rollar
                </Label>
                <button
                  type="button"
                  onClick={handleSelectAllRoles}
                  className="text-sm text-purple-600 hover:text-purple-700">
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
                      className="text-sm text-gray-700">
                      {role}
                    </Label>
                  </div>
                ))}
              </div>
              {errors.role && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.role.message}
                </p>
              )}
            </div>

            {/* Branches */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-sm font-medium text-gray-900">
                  Filiallar
                </Label>
                <button
                  type="button"
                  onClick={handleSelectAllBranches}
                  className="text-sm text-purple-600 hover:text-purple-700">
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
                      className="flex items-center space-x-2">
                      <Checkbox
                        id={`branch-${branch.id}`}
                        checked={selectedBranches.includes(branch.id)}
                        onCheckedChange={() => handleBranchToggle(branch.id)}
                      />
                      <Label
                        htmlFor={`branch-${branch.id}`}
                        className="text-sm text-gray-700">
                        {branch.name}
                      </Label>
                    </div>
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
              <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start gap-2 mt-2">
                <AlertCircle size={16} className="mt-[2px]" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <Button
              type="button"
              onClick={onClose}
              disabled={isCreating}
              variant="outline"
              className="px-4 py-2.5 text-sm font-semibold text-gray-700">
              Bekor qilish
            </Button>

            <Button
              type="submit"
              disabled={isCreating || !isValid}
              className="bg-[#7F56D9] hover:bg-[#6E46C9] text-white font-semibold rounded-lg px-4 py-2.5">
              {isCreating ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
