import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useUpdateProductCategoryMutation } from "@/features/gift-category/gift-categoryApi";
import { AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

// ✅ Zod Schema
const categorySchema = z.object({
  name_uz: z.string().min(1, "Uzbek nomini kiriting"),
  name_ru: z.string().min(1, "Русский nomini kiriting"),
  name_en: z.string().min(1, "English nomini kiriting"),
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface CategoryEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: {
    id?: number;
    name_uz: string;
    name_ru: string;
    name_en: string;
  } | null;
}

export default function CategoryEditModal({
  open,
  onOpenChange,
  category,
}: CategoryEditModalProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name_uz: "",
      name_ru: "",
      name_en: "",
    },
  });
  const { t } = useTranslation();
  // ✅ RTK Query mutation
  const [updateCategory, { isLoading }] = useUpdateProductCategoryMutation();

  // ✅ Modal ochilganda formani to‘ldirish
  useEffect(() => {
    if (category) {
      reset({
        name_uz: category.name_uz || "",
        name_ru: category.name_ru || "",
        name_en: category.name_en || "",
      });
    }
  }, [category, reset]);

  const handleClose = () => {
    reset({
      name_uz: "",
      name_ru: "",
      name_en: "",
    });
    onOpenChange(false);
  };

  const onSubmit = async (data: CategoryFormData) => {
    try {
      setErrorMessage(null); // eski xabarni tozalaymiz
      if (!category?.id) {
        toast.error(t("GiftsCatigoryEditModalKategoriyaIDtopilmadi"));
        return;
      }

      await updateCategory({
        id: category.id,
        body: data,
      }).unwrap();

      toast.success(
        t("GiftsCatigoryEditModalKategoriyaMuvaffaqiyatliOzgartirildi"),
      );
      handleClose();
    } catch (error) {
      console.error(" xato:", error);

      const message =
        error?.data?.message ||
        error?.message ||
        t("GiftsCatigoryEditModalMuvaffaqiyatsizOzgartirildi"); // Toast va form ichida chiqaramiz

      toast.error(message);
      setErrorMessage(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] p-6 rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Kategoriyani tahrirlash
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 mt-4">
          {/* === Uzbek === */}
          <div>
            <label className="block text-sm font-medium mb-1">Uzbek</label>
            <Controller
              name="name_uz"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="Masalan: Sovg'a 1"
                  className={`h-10 ${
                    errors.name_uz ? "border-red-500" : ""
                  } focus-visible:ring-1 focus-visible:ring-purple-500`}
                />
              )}
            />
            {errors.name_uz && (
              <p className="text-xs text-red-500 mt-1">
                {errors.name_uz.message}
              </p>
            )}
          </div>
          {/* === Русский === */}
          <div>
            <label className="block text-sm font-medium mb-1">Русский</label>
            <Controller
              name="name_ru"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="Например: Электроника"
                  className={`h-10 ${
                    errors.name_ru ? "border-red-500" : ""
                  } focus-visible:ring-1 focus-visible:ring-purple-500`}
                />
              )}
            />
            {errors.name_ru && (
              <p className="text-xs text-red-500 mt-1">
                {errors.name_ru.message}
              </p>
            )}
          </div>
          {/* === English === */}
          <div>
            <label className="block text-sm font-medium mb-1">English</label>
            <Controller
              name="name_en"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="Example: Electronics"
                  className={`h-10 ${
                    errors.name_en ? "border-red-500" : ""
                  } focus-visible:ring-1 focus-visible:ring-purple-500`}
                />
              )}
            />
            {errors.name_en && (
              <p className="text-xs text-red-500 mt-1">
                {errors.name_en.message}
              </p>
            )}
          </div>
           {" "}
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
          {/* === Footer === */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="text-gray-600"
            >
              Bekor qilish
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isLoading ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
