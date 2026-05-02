import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Grid2X2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useCreateProductCategoryMutation } from "@/features/gift-category/gift-categoryApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useGetProfileQuery } from "@/features/user/userApi";
import { useAuth } from "@/contexts/AuthContext";

// ✅ Zod Schema
const categorySchema = z.object({
  nameUz: z.string().min(1, "Uzbek nomini kiriting"),
  nameRu: z.string().min(1, "Русский nomini kiriting"),
  nameEn: z.string().min(1, "English nomini kiriting"),
});

type CategoryFormData = z.infer<typeof categorySchema>;

export default function CreateCategoryModal({
  onSuccess,
}: {
  onSuccess?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const { role } = useAuth();
  // ✅ RTK Query Mutation hook
  const [createCategory, { isLoading }] = useCreateProductCategoryMutation();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      nameUz: "",
      nameRu: "",
      nameEn: "",
    },
  });

  const handleClose = () => {
    setOpen(false);
    reset();
  };

  // ✅ Submit
  const onSubmit = async (data: CategoryFormData) => {
    try {
      setErrorMessage(null); // eski xabarni tozalaymiz
      // Backend formatga moslab yuboramiz
      const payload = {
        name_uz: data.nameUz,
        name_ru: data.nameRu,
        name_en: data.nameEn,
        branchId: branchId,
      };

      await createCategory(payload).unwrap();

      toast.success("Kategoriya muvaffaqiyatli qo'shildi 🎉");
      handleClose();

      // Trigger parent refetch
      if (onSuccess) {
        setTimeout(() => {
          onSuccess();
        }, 100);
      }
    } catch (error) {
      const message =
        error?.data?.message || error?.message || " xatolik yuz berdi"; // Toast va form ichida chiqaramiz

      toast.error(message);
      setErrorMessage(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center gap-2 text-main px-4 py-2.5 h-10 rounded-lg"
        >
          <span className="text-sm">Kategoriya qo'shish</span>
          <Plus size={20} />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px] p-0">
        {/* Header */}
        {role !== "STUDENT" && (
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
                <Grid2X2 size={24} className="text-gray-600" />
              </div>
              <DialogTitle className="text-xl font-semibold text-gray-900 text-c">
                Kategoriya qo'shish
              </DialogTitle>
            </div>
          </DialogHeader>
        )}

        {/* Form */}
        <div className="px-6 py-6 space-y-6">
          {/* Uzbek */}
          <div>
            <Label
              htmlFor="nameUz"
              className="text-sm font-medium text-gray-700 block mb-2"
            >
              Uzbek
            </Label>
            <Controller
              name="nameUz"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="nameUz"
                  type="text"
                  placeholder="Nomini kiriting"
                  className={`h-11 ${errors.nameUz ? "border-red-500" : ""}`}
                />
              )}
            />
            {errors.nameUz && (
              <p className="text-xs text-red-500 mt-1">
                {errors.nameUz.message}
              </p>
            )}
          </div>

          {/* Русский */}
          <div>
            <Label
              htmlFor="nameRu"
              className="text-sm font-medium text-gray-700 block mb-2"
            >
              Русский
            </Label>
            <Controller
              name="nameRu"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="nameRu"
                  type="text"
                  placeholder="Nomini kiriting"
                  className={`h-11 ${errors.nameRu ? "border-red-500" : ""}`}
                />
              )}
            />
            {errors.nameRu && (
              <p className="text-xs text-red-500 mt-1">
                {errors.nameRu.message}
              </p>
            )}
          </div>

          {/* English */}
          <div>
            <Label
              htmlFor="nameEn"
              className="text-sm font-medium text-gray-700 block mb-2"
            >
              English
            </Label>
            <Controller
              name="nameEn"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="nameEn"
                  type="text"
                  placeholder="Nomini kiriting"
                  className={`h-11 ${errors.nameEn ? "border-red-500" : ""}`}
                />
              )}
            />
            {errors.nameEn && (
              <p className="text-xs text-red-500 mt-1">
                {errors.nameEn.message}
              </p>
            )}
          </div>

          {errorMessage && (
            <div className="">
               {" "}
              <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start 		gap-2 mt-2">
                  <AlertCircle size={16} className="mt-\[2px]" /> {" "}
                <span>{errorMessage}</span> {" "}
              </div>
               {" "}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
          <Button
            onClick={handleClose}
            variant="outline"
            className="px-6 py-2.5 text-sm font-medium h-10"
          >
            Bekor qilish
          </Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            className="px-6 py-2.5 text-sm font-medium bg-purple-600 hover:bg-purple-700 h-10"
            disabled={isLoading}
          >
            {isLoading ? "Saqlanmoqda..." : "Saqlash"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
