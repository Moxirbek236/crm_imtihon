import { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertCircle, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { ROLESARRAY } from "@/lib/constants";
import { useGetAllBranchReasonsQuery, useUpdateReasonMutation } from "@/features/reasons/reasonApi";
import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import { z } from "zod";

// 🧩 Schema
const reasonSchema = z.object({
  name_uz: z.string().min(2, "Iltimos, O‘zbekcha nomni kiriting"),
  name_ru: z.string().min(2, "Iltimos, Ruscha nomni kiriting"),
  name_en: z.string().min(2, "Iltimos, Inglizcha nomni kiriting"),
  role: z.array(z.string()).nonempty("Kamida bitta rol tanlanishi kerak"),
  branchIds: z.array(z.number()).nonempty("Kamida bitta filial tanlanishi kerak"),
});

type ReasonFormData = z.infer<typeof reasonSchema>;

interface UpdateReasonProps {
  reasonId: number;
  data?: {
    name_uz: string;
    name_ru: string;
    name_en: string;
    role: string[];
  };
  refetch1?: () => void;
  refetch2?: () => void;
}

export default function UpdateReason({
  reasonId,
  data,
  refetch1,
  refetch2,
}: UpdateReasonProps) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [updateReason, { isLoading }] = useUpdateReasonMutation();

  const roles = ROLESARRAY;

  // 🧾 Form setup
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ReasonFormData>({
    resolver: zodResolver(reasonSchema),
    mode: "onChange",
    defaultValues: {
      name_uz: data?.name_uz || "",
      name_ru: data?.name_ru || "",
      name_en: data?.name_en || "",
      role: data?.role || [],
      branchIds: [1],
    },
  });

  const selectedRoles = watch("role");
  const selectedBranches = watch("branchIds");

  // 🔹 API-lar
  const { data: alreadySelectedBranches, isLoading: isSelectedBranchesLoading } =
    useGetAllBranchReasonsQuery(reasonId);

  // 🔁 Data o‘zgarsa yoki oldindan tanlangan filiallar kelsa — reset qilamiz
  useEffect(() => {
    reset({
      name_uz: data?.name_uz || "",
      name_ru: data?.name_ru || "",
      name_en: data?.name_en || "",
      role: data?.role || [],
      branchIds: [1],
    });
  }, [data, alreadySelectedBranches, reset]);

  // 🧠 Role tanlash
  const handleSelectAllRoles = () => {
    const allSelected = selectedRoles.length === roles.length;
    setValue("role", allSelected ? [] : [...roles], { shouldValidate: true });
  };

  const handleRoleToggle = (role: string) => {
    const updated = selectedRoles.includes(role)
      ? selectedRoles.filter((r) => r !== role)
      : [...selectedRoles, role];
    setValue("role", updated, { shouldValidate: true });
  };

  // ✅ Submit
  const onSubmit = async (formData: ReasonFormData) => {
    try {
      setErrorMessage(null);

      const body = {
        name_uz: formData.name_uz.trim(),
        name_ru: formData.name_ru.trim(),
        name_en: formData.name_en.trim(),
        role: formData.role,
        branchIds: formData.branchIds,
      };

      await updateReason({ id: reasonId, body }).unwrap();

      refetch1?.();
      refetch2?.();
      toast.success("Sabab muvaffaqiyatli yangilandi ✅");
      setOpen(false);
    } catch (error: any) {
      const message = error?.data?.message || "Xatolik yuz berdi";
      setErrorMessage(message);
      toast.error(message);
      console.error(error);
    }
  };

  const handleClose = () => setOpen(false);

  return (
    <>
      {/* ✏️ OCHISH TUGMASI */}
      <Button variant="ghost" onClick={() => setOpen(true)}>
        <Pencil className="w-4 h-4" />
      </Button>

      {/* 🧩 MODAL */}
      {open && (
        <>
          <div onClick={handleClose} className="fixed inset-0 z-40" />

          <div className="fixed top-0 right-0 h-screen w-[380px] bg-white shadow-2xl z-50 flex flex-col transition-all duration-300 ease-out">
            {/* HEADER */}
            <div className="px-6 py-5 border-b border-gray-200 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Sababni tahrirlash
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Sabab ma'lumotlarini o‘zgartiring.
                </p>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col h-full overflow-auto"
            >
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                {/* O‘zbekcha nom */}
                <div>
                  <Label className="text-sm font-semibold">O‘zbekchada nomi</Label>
                  <Input {...register("name_uz")} />
                  {errors.name_uz && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.name_uz.message}
                    </p>
                  )}
                </div>

                {/* Ruscha nom */}
                <div>
                  <Label className="text-sm font-semibold">Ruscha nomi</Label>
                  <Input {...register("name_ru")} />
                  {errors.name_ru && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.name_ru.message}
                    </p>
                  )}
                </div>

                {/* Inglizcha nom */}
                <div>
                  <Label className="text-sm font-semibold">Inglizcha nomi</Label>
                  <Input {...register("name_en")} />
                  {errors.name_en && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.name_en.message}
                    </p>
                  )}
                </div>

                {/* ROLLAR */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-sm font-semibold">
                      Sabab mavjud bo‘ladigan rollar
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
                          className="text-sm cursor-pointer text-gray-700"
                        >
                          {role}
                        </Label>
                      </div>
                    ))}
                  </div>
                  {errors.role && (
                    <p className="text-red-500 text-sm mt-1">{errors.role.message}</p>
                  )}
                </div>

                {/* Xatolik chiqsa */}
                {errorMessage && (
                  <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start gap-2 mt-2">
                    <AlertCircle size={16} className="mt-[2px]" />
                    <span>{errorMessage}</span>
                  </div>
                )}
              </div>

              {/* FOOTER */}
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  onClick={handleClose}
                  disabled={isLoading}
                  variant="outline"
                >
                  Bekor qilish
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="bg-[#7F56D9] hover:bg-[#6E46C9] text-white"
                >
                  {isLoading ? "Yangilanmoqda..." : "Yangilash"}
                </Button>
              </div>
            </form>
          </div>
        </>
      )}
    </>
  );
}
