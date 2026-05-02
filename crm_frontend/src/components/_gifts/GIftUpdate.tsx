import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { X, Upload, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUpdateProductMutation } from "@/features/gifts/giftApi";
import { useGetAllProductCategoriesQuery } from "@/features/gift-category/gift-categoryApi";
import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { toast } from "sonner";
import { giftSchema, type GiftFormData } from "@/zodSchemas/giftSchema";
import { useCounterStore } from "@/zustandStore/store";
import { eduCoin } from "@/assets";
import { type ChangeEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

interface GiftUpdateProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  product: any;
}

export default function GiftUpdate({
  product,
  open,
  setOpen,
}: GiftUpdateProps) {
  const { t } = useTranslation();
  const { increment } = useCounterStore();
  const [imagePreview, setImagePreview] = useState<string>("");
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const [updateProduct, { isLoading }] = useUpdateProductMutation();
  const { data: branchData } = useGetBranchIdNamesQuery("ACTIVE");
  const { data: categoryData, isLoading: categoriesLoading } =
    useGetAllProductCategoriesQuery();
  const categories = categoryData?.data || [];

  const { status } = useAuth();

  const ROLESARRAY =
    status === "CENTER"
      ? ["TEACHER", "STUDENT"]
      : ["TEACHER", "SCHOOL_STUDENT"];

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<GiftFormData>({
    resolver: zodResolver(giftSchema),
    defaultValues: {
      name_uz: "",
      name_ru: "",
      name_en: "",
      description_uz: "",
      description_ru: "",
      description_en: "",
      price: "",
      amount: "",
      productCategoryIds: [],
      branchId: [],
    },
  });

  // Modal ochilganda ma'lumotlarni yuklash
  useEffect(() => {
    if (open && product && !isInitialized) {
      const categoryIds =
        product?.productDetails?.map((p: any) => p.productCategoryId) || [];
      const branchIds =
        product?.productBranch?.map((b: any) => b.branchId) || [];
      const roles = product?.roles || [];

      // Reset qilish
      reset({
        name_uz: product.name_uz || "",
        name_ru: product.name_ru || "",
        name_en: product.name_en || "",
        description_uz: product.description_uz || "",
        description_ru: product.description_ru || "",
        description_en: product.description_en || "",
        price: product.price ? String(product.price) : "",
        amount: product.amount ? String(product.amount) : "",
        productCategoryIds: categoryIds,
        branchId: branchIds,
      });

      setSelectedRoles(roles);

      const imgUrl = product.img ? `${BASE_URL_FILE}/${product.img}` : "";
      setImagePreview(imgUrl);
      setErrorMessage(null);
      setIsInitialized(true);
    }

    // Modal yopilganda reset
    if (!open && isInitialized) {
      setIsInitialized(false);
    }
  }, [open, product, reset, isInitialized]);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue("img", file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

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

  const handleCheckboxChange = (
    id: number,
    checked: boolean,
    field: "productCategoryIds" | "branchId",
  ) => {
    const current = watch(field) || [];
    if (checked) {
      setValue(field, [...current, id]);
    } else {
      setValue(
        field,
        current.filter((v) => v !== id),
      );
    }
  };

  const handleClose = () => {
    setOpen(false);
    setErrorMessage(null);
    setIsInitialized(false);
  };

  const onSubmit = async (data: GiftFormData) => {
    if (selectedRoles.length === 0) {
      toast.error(t("GiftsUpdateHechbo'lmagandabittaroltanlang"));
      return;
    }

    try {
      setErrorMessage(null);

      const formData = new FormData();
      formData.append("name_uz", data.name_uz);
      formData.append("name_ru", data.name_ru);
      formData.append("name_en", data.name_en);
      formData.append("description_uz", data.description_uz);
      formData.append("description_ru", data.description_ru);
      formData.append("description_en", data.description_en);
      formData.append("price", String(Number(data.price)));
      formData.append("amount", String(Number(data.amount)));

      data.productCategoryIds.forEach((id) =>
        formData.append("productCategoryId", String(id)),
      );
      data.branchId.forEach((id) => formData.append("branchId", String(id)));
      selectedRoles.forEach((r) => formData.append("roles", r));

      if (data.img) {
        formData.append("img", data.img);
      }

      await updateProduct({ id: product.id, body: formData }).unwrap();
      increment();
      toast.success(t("GiftsUpdateSovg'amuvaffaqiyatliyangilandi"));
      handleClose();
    } catch (error: any) {
      console.error("Xato:", error);
      const message =
        error?.data?.message ||
        error?.message ||
        t("GiftsUpdateXatolikyuzberdi");
      toast.error(message);
      setErrorMessage(message);
    }
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div onClick={handleClose} className="fixed inset-0 bg-black/30 z-40" />

      {/* Drawer */}
      <div className="fixed top-0 right-0 h-screen w-[370px] bg-white shadow-2xl z-50 overflow-hidden">
        {/* Form wrapper - BU MUHIM! */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col h-full"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-start flex-shrink-0">
            <div>
              <h2 className="text-lg font-semibold">
                {t("GiftsUpdateSovg'anitahrirlash")}
              </h2>
              <p className="text-sm text-gray-600">
                {t("GiftsUpdateSovg'amalumotlariniyangilang")}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            <Tabs defaultValue="uz" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="uz">{t("GiftsTabUz")}</TabsTrigger>
                <TabsTrigger value="ru">{t("GiftsTabRu")}</TabsTrigger>
                <TabsTrigger value="en">{t("GiftsTabEn")}</TabsTrigger>
              </TabsList>

              {["uz", "ru", "en"].map((lang) => (
                <TabsContent key={lang} value={lang} className="space-y-3">
                  <div>
                    <Label className="text-sm font-medium block mb-2">
                      {t("GiftsUpdateName")}
                    </Label>
                    <Input
                      {...register(`name_${lang}` as keyof GiftFormData)}
                      placeholder={t("GiftsUpdateMa'lumotnikiritng")}
                    />
                    {errors[`name_${lang}` as keyof GiftFormData] && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors[`name_${lang}` as keyof GiftFormData]?.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium block mb-2">
                      {t("GiftsUpdateTa'rifi")}
                    </Label>
                    <textarea
                      {...register(`description_${lang}` as keyof GiftFormData)}
                      placeholder={t("GiftsUpdateTa'rifnikiritng")}
                      className="w-full min-h-[80px] border rounded-lg p-2 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                    />
                    {errors[`description_${lang}` as keyof GiftFormData] && (
                      <p className="text-red-500 text-sm mt-1">
                        {
                          errors[`description_${lang}` as keyof GiftFormData]
                            ?.message
                        }
                      </p>
                    )}
                  </div>
                </TabsContent>
              ))}
            </Tabs>

            {/* Narxi */}
            <div>
              <Label className="text-sm font-medium block mb-2">
                {t("GiftsUpdateNarxi")}
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-2.5">
                  <img src={eduCoin} className="w-[20px] h-[20px]" alt="" />
                </span>
                <Input
                  type="number"
                  {...register("price")}
                  placeholder={t("GiftsUpdateCoinnarxinikiriting")}
                  className="pl-9"
                />
              </div>
              {errors.price && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.price.message}
                </p>
              )}
            </div>

            {/* Soni */}
            <div>
              <Label className="text-sm font-medium block mb-2">
                {t("GiftsUpdateSovg'alarsoni")}
              </Label>
              <Input
                type="number"
                {...register("amount")}
                placeholder={t("GiftsUpdateSonnikiritng")}
              />
              {errors.amount && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.amount.message}
                </p>
              )}
            </div>

            {/* Kategoriyalar */}
            <div>
              <Label className="text-sm font-medium block mb-2">
                {t("GiftsUpdateKategoriyalar")}{" "}
                <span className="text-red-500">*</span>
              </Label>
              <div className="space-y-2 border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-[150px] overflow-y-auto">
                {categoriesLoading ? (
                  <p className="text-sm text-gray-500">
                    {t("GiftsUpdareYuklanmoqda")}
                  </p>
                ) : categories.length > 0 ? (
                  categories.map((cat: any) => (
                    <div key={cat.id} className="flex items-center">
                      <Checkbox
                        id={`cat-${cat.id}`}
                        checked={
                          watch("productCategoryIds")?.includes(cat.id) || false
                        }
                        onCheckedChange={(checked) =>
                          handleCheckboxChange(
                            cat.id,
                            checked as boolean,
                            "productCategoryIds",
                          )
                        }
                      />
                      <label
                        htmlFor={`cat-${cat.id}`}
                        className="ml-2 text-sm text-gray-700 cursor-pointer"
                      >
                        {cat.name_uz}
                      </label>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    {t("GiftsUpdateKategoriyalarTopilmadi")}
                  </p>
                )}
              </div>
              {errors.productCategoryIds && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.productCategoryIds.message}
                </p>
              )}
            </div>

            {/* Filiallar */}
            <div>
              <Label className="text-sm font-medium block mb-2">
                {t("GiftsUpdateFiliallar")}{" "}
                <span className="text-red-500">*</span>
              </Label>
              <div className="space-y-2 border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-[150px] overflow-y-auto">
                {!branchData ? (
                  <p className="text-sm text-gray-500">
                    {t("GiftsUpdareYuklanmoqda")}
                  </p>
                ) : branchData.length > 0 ? (
                  branchData.map((branch: any) => (
                    <div key={branch.id} className="flex items-center">
                      <Checkbox
                        id={`branch-${branch.id}`}
                        checked={
                          watch("branchId")?.includes(branch.id) || false
                        }
                        onCheckedChange={(checked) =>
                          handleCheckboxChange(
                            branch.id,
                            checked as boolean,
                            "branchId",
                          )
                        }
                      />
                      <label
                        htmlFor={`branch-${branch.id}`}
                        className="ml-2 text-sm text-gray-700 cursor-pointer"
                      >
                        {branch.name}
                      </label>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    {t("GiftsUpdateFiliallarTopilmadi")}
                  </p>
                )}
              </div>
              {errors.branchId && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.branchId.message}
                </p>
              )}
            </div>

            {/* Rollar */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-sm font-medium">
                  {t("GiftsUpdateRollar")}{" "}
                  <span className="text-red-500">*</span>
                </Label>
                <button
                  type="button"
                  onClick={handleSelectAllRoles}
                  className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                >
                  {selectedRoles.length === ROLESARRAY.length
                    ? t("GiftsUpdateBarchasinio'chirish")
                    : t("GiftsUpdateHammasinitanlash")}
                </button>
              </div>
              <div className="space-y-2 border border-gray-200 rounded-lg p-3 bg-gray-50">
                {ROLESARRAY.map((role) => (
                  <div key={role} className="flex items-center">
                    <Checkbox
                      id={`role-${role}`}
                      checked={selectedRoles.includes(role)}
                      onCheckedChange={() => handleRoleToggle(role)}
                    />
                    <Label
                      htmlFor={`role-${role}`}
                      className="ml-2 text-sm cursor-pointer text-gray-700"
                    >
                      {role}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Rasm */}
            <div>
              <Label className="text-sm font-medium block mb-2">
                {t("GiftsUpdateSurati")}
              </Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setValue("img", undefined);
                        setImagePreview("");
                      }}
                      className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                    >
                      <X size={16} className="text-gray-600" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-center mb-3">
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <Upload size={20} className="text-gray-600" />
                      </div>
                    </div>
                    <div className="text-sm">
                      <label className="text-purple-600 font-semibold cursor-pointer hover:text-purple-700">
                        {t("GiftsUpdateRasmYuklash")}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </>
                )}
              </div>
            </div>

            {errorMessage && (
              <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start gap-2">
                <AlertCircle size={16} className="mt-[2px] flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 flex-shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
              className="px-4 py-2.5"
            >
              {t("GiftsUpdateBekorqilish")}
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2.5 bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
            >
              {isLoading
                ? t("GiftsUpdateSaqlanmoqda")
                : t("GiftsUpdateSaqlash")}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
