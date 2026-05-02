import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { X, Upload, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateProductMutation } from "@/features/gifts/giftApi";
import { useGetAllProductCategoriesQuery } from "@/features/gift-category/gift-categoryApi";
import { toast } from "sonner";
import { giftSchema, type GiftFormData } from "@/zodSchemas/giftSchema";
import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import { useCounterStore } from "@/zustandStore/store";
import { eduCoin } from "@/assets";
import { useAuth } from "@/contexts/AuthContext";


export default function GiftCreate() {
  const [open, setOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { increment } = useCounterStore();

  const [createProduct, { isLoading, error }] = useCreateProductMutation();
  const { data: branchData } = useGetBranchIdNamesQuery("ACTIVE");

  const { data, isLoading: categoriesLoading } =
    useGetAllProductCategoriesQuery();
  const categories = data?.data || [];

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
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
  const { role, status } = useAuth();

  const ROLESARRAY = status === "CENTER"
    ? ["TEACHER", "STUDENT"]
    : ["TEACHER", "SCHOOL_STUDENT"];

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    reset();
    setImagePreview("");
    setSelectedRoles([]);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleCheckboxChange = (categoryId: number, checked: boolean) => {
    const current = watch("productCategoryIds");
    if (checked) {
      setValue("productCategoryIds", [...current, categoryId]);
    } else {
      setValue(
        "productCategoryIds",
        current.filter((id) => id !== categoryId)
      );
    }
  };

  const handleRoleToggle = (role: string) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleSelectAllRoles = () => {
    if (selectedRoles.length === ROLESARRAY.length) {
      setSelectedRoles([]);
    } else {
      setSelectedRoles([...ROLESARRAY]);
    }
  };

  const onSubmit = async (data: GiftFormData) => {
    if (selectedRoles.length === 0) {
      toast.error("❌ Hech bo'lmaganda bitta rol tanlang");
      return;
    }

    try {
      setErrorMessage(null);

      const formData = new FormData();

      formData.append("name_uz", data.name_uz || "");
      formData.append("name_ru", data.name_ru || "");
      formData.append("name_en", data.name_en || "");
      formData.append("description_uz", data.description_uz || "");
      formData.append("description_ru", data.description_ru || "");
      formData.append("description_en", data.description_en || "");
      formData.append("price", String(Number(data.price) || 0));
      formData.append("amount", String(Number(data.amount) || 0));

      data.branchId.forEach((id) => formData.append("branchId", String(id)));
      data.productCategoryIds.forEach((id) =>
        formData.append("productCategoryId", String(id))
      );
      selectedRoles.forEach((role) => formData.append("roles", role));

      if (data.img) {
        formData.append("img", data.img);
      }

      await createProduct(formData).unwrap();
      increment();
      toast.success("Sovg'a muvaffaqiyatli qo'shildi");
      handleClose();
    } catch (error: any) {
      console.error("xato:", error);

      const message =
        error?.data?.message || error?.message || "xatolik yuz berdi";

      toast.error(message);
      setErrorMessage(message);
    }
  };

  return (
    <>
      {role !== "STUDENT" && (
        <Button
          onClick={handleOpen}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 h-10 rounded-lg">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            fill="none"
            viewBox="0 0 14 14">
            <path
              d="M7 1.166v11.667M1.167 7h11.666"
              stroke="white"
              strokeWidth="1.667"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Sovg'a qo'shish
        </Button>
      )}

      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[370px] bg-white shadow-2xl z-50 transition-all duration-300 overflow-hidden ${open ? "right-0" : "-right-[448px]"
          }`}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex h-full flex-col">
          <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-start">
            <div>
              <h2 className="text-lg font-semibold">Sovg'a qo'shish</h2>
              <p className="text-sm text-gray-600">
                Bu yerda siz yangi sovg'a qo'shishingiz mumkin.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            <Tabs defaultValue="uz" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="uz">Uzbekcha</TabsTrigger>
                <TabsTrigger value="ru">Русский</TabsTrigger>
                <TabsTrigger value="en">English</TabsTrigger>
              </TabsList>

              {["uz", "ru", "en"].map((lang) => (
                <TabsContent key={lang} value={lang}>
                  <div>
                    <Label className="text-sm font-medium block mb-2">
                      Nomi
                    </Label>
                    <Input
                      {...register(`name_${lang}` as keyof GiftFormData)}
                      placeholder="Ma'lumotni kiriting"
                    />
                    {errors[`name_${lang}` as keyof GiftFormData] && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors[`name_${lang}` as keyof GiftFormData]?.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium block mb-2">
                      Ta'rifi
                    </Label>
                    <textarea
                      {...register(`description_${lang}` as keyof GiftFormData)}
                      placeholder="Ta'rifni kiriting..."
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

            <div>
              <Label className="text-sm font-medium block mb-2">Narxi</Label>
              <div className="relative">
                <span className="absolute left-3 top-2.5">
                  <img src={eduCoin} className="w-[20px] h-[20px]" alt="" />
                </span>
                <Input
                  type="number"
                  {...register("price")}
                  placeholder="coin narhini kiriting"
                  className="pl-9"
                />
                {errors.price && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.price.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium block mb-2">
                Sovg'alar soni
              </Label>
              <Input
                type="number"
                {...register("amount")}
                placeholder="Sonini kiriting"
              />
              {errors.amount && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.amount.message}
                </p>
              )}
            </div>

            <div>
              <Label className="text-sm font-medium block mb-2 text-gray-700">
                Kategoriyalar <span className="text-red-500">*</span>
              </Label>
              <div className="space-y-2 border border-gray-200 rounded-lg p-3 bg-gray-50">
                {categoriesLoading ? (
                  <p className="text-sm text-gray-500">Yuklanmoqda...</p>
                ) : categories.length > 0 ? (
                  categories.map((cat) => (
                    <div key={cat.id} className="flex items-center">
                      <Checkbox
                        id={`cat-${cat.id}`}
                        checked={watch("productCategoryIds").includes(cat.id)}
                        onCheckedChange={(checked) =>
                          handleCheckboxChange(cat.id, checked as boolean)
                        }
                      />
                      <label
                        htmlFor={`cat-${cat.id}`}
                        className="ml-2 text-sm text-gray-700 cursor-pointer">
                        {cat.name_uz}
                      </label>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    Kategoriyalar topilmadi
                  </p>
                )}
              </div>
              {errors.productCategoryIds && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.productCategoryIds.message}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-sm font-medium text-gray-900">
                  Sovg'a mavjud bo'ladigan rollar{" "}
                  <span className="text-red-500">*</span>
                </Label>
                <button
                  type="button"
                  onClick={handleSelectAllRoles}
                  className="text-sm text-purple-600 hover:text-purple-700 font-medium">
                  {selectedRoles.length === ROLESARRAY.length
                    ? "Barchasini o'chirish"
                    : "Hammasini tanlash"}
                </button>
              </div>
              <div className="space-y-2.5 border border-gray-200 rounded-lg p-3 bg-gray-50">
                {ROLESARRAY.map((role) => (
                  <div key={role} className="flex items-center space-x-2">
                    <Checkbox
                      id={`role-${role}`}
                      checked={selectedRoles.includes(role)}
                      onCheckedChange={() => handleRoleToggle(role)}
                    />
                    <Label
                      htmlFor={`role-${role}`}
                      className="text-sm font-normal cursor-pointer text-gray-700">
                      {role}
                    </Label>
                  </div>
                ))}
              </div>
              {selectedRoles.length === 0 && (
                <p className="text-red-500 text-sm mt-1">
                  Hech bo'lmaganda bitta rol tanlang
                </p>
              )}
            </div>

            <div>
              <Label className="text-sm font-medium block mb-2 text-gray-700">
                Filiallar <span className="text-red-500">*</span>
              </Label>
              <div className="space-y-2 border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-[200px] overflow-y-auto">
                {!branchData ? (
                  <p className="text-sm text-gray-500">Yuklanmoqda...</p>
                ) : branchData.length > 0 ? (
                  branchData.map((branch) => (
                    <div key={branch.id} className="flex items-center">
                      <Checkbox
                        id={`branch-${branch.id}`}
                        checked={watch("branchId").includes(branch.id)}
                        onCheckedChange={(checked) => {
                          const current = watch("branchId");
                          if (checked) {
                            setValue("branchId", [...current, branch.id]);
                          } else {
                            setValue(
                              "branchId",
                              current.filter((id) => id !== branch.id)
                            );
                          }
                        }}
                      />
                      <label
                        htmlFor={`branch-${branch.id}`}
                        className="ml-2 text-sm text-gray-700 cursor-pointer">
                        {branch.name}
                      </label>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">Filiallar topilmadi</p>
                )}
              </div>
              {errors.branchId && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.branchId.message}
                </p>
              )}
            </div>

            <div>
              <Label className="text-sm font-medium block mb-2">Surati</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400">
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
                      className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100">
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
                        Click to upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                      <span className="text-gray-600"> or drag and drop</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
            <Button
              type="button"
              onClick={handleClose}
              variant="outline"
              className="px-4 py-2.5 text-sm font-semibold">
              Bekor qilish
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2.5 text-sm font-semibold bg-purple-600 text-white hover:bg-purple-700">
              {isLoading ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </div>
          {errorMessage && (
            <div className="px-6 pb-4">
              <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start gap-2">
                <AlertCircle size={16} className="mt-[2px]" />
                <span>{errorMessage}</span>
              </div>
            </div>
          )}
        </form>
      </div>
    </>
  );
}