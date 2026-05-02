import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Pencel from "../../svg/Pencel";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Textarea } from "../../ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../ui/select";
import { Checkbox } from "../../ui/checkbox";
import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import {
  useGetCourseBranchesQuery,
  useUpdateCourseMutation,
} from "@/features/courses/courseApi";
import { toast } from "sonner";
import { courseSchema, type CourseFormData } from "@/zodSchemas/courseSchema";
import { useGetAllCourseCategoriesQuery } from "@/features/course-category/course-categoryApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { AlertCircle } from "lucide-react";

export default function CourseEdit({ data }) {
  const [open, setOpen] = useState(false);
  const { data: branches } = useGetBranchIdNamesQuery("ACTIVE");
  const [updateCourse, { isLoading }] = useUpdateCourseMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const branchId = useSelector((state: RootState) => state.branch.branchId);

  const courseBranchesArray = data.CourseBranch || [];
  const {
    data: categoriesData,
    isLoading: isCourseCategoriesLoading,
    isError: isCourseCategoriesError,
  } = useGetAllCourseCategoriesQuery(branchId, { skip: !branchId });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      name: data?.name || "",
      price: data?.price || "",
      durationMinut: data?.durationMinut || 0,
      durationMonths: data?.durationMonths || 0,
      description: data?.description || "",
      categoryId: data?.categoryId || null,
      color: data?.color || "#000000",
      branchId: [], // 🚨 bosh bo‘lsin, keyin courseBranches orqali to‘ldiramiz
    },
  });

  const selectedBranches = watch("branchId");
  const selectedColor = watch("color");

  // 🔥 Coursega tegishli branchlarni avtomatik belgilash
  useEffect(() => {
    if (courseBranchesArray && courseBranchesArray.length > 0) {
      const ids: number[] = courseBranchesArray.map(
        (b: any) => b.branchId || b.id,
      );
      setValue("branchId", ids);
    }
  }, [courseBranchesArray, setValue]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const toggleBranch = (id: number) => {
    const current = watch("branchId");
    const newValue = current.includes(id)
      ? current.filter((b) => b !== id)
      : [...current, id];
    setValue("branchId", newValue);
  };

  const selectAllBranches = () => {
    if (selectedBranches.length === branches?.length) {
      setValue("branchId", []);
    } else {
      setValue("branchId", branches?.map((b: any) => b.id) || []);
    }
  };
  const onSubmit = async (formData: CourseFormData) => {
    try {
      setErrorMessage(null); // eski xabarni tozalaymiz
      await updateCourse({
        id: data.id,
        body: formData,
      }).unwrap();
      toast.success("Kurs muvaffaqiyatli yangilandi!");
      handleClose();
    } catch (error: any) {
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
      {/* Edit button */}
      <button onClick={handleOpen} className="text-black">
        <Pencel color={"#475467"} />
      </button>

      {/* Background overlay */}
      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      {/* Side modal */}
      <div
        className={`fixed top-0 h-screen w-[372px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[480px]"
        }`}>
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="px-6 pt-5 pb-4 border-b border-gray-200 flex items-start justify-between shrink-0">
            <h2 className="text-lg font-semibold text-gray-900">
              Kursni tahrirlash
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-700 text-2xl leading-none">
              ×
            </button>
          </div>

          {/* Content */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex-1 flex flex-col overflow-scroll">
            <div className="p-6 flex-1 overflow-y-auto space-y-4">
              {/* Kurs nomi */}
              <div>
                <Label htmlFor="name" className="block mb-2">
                  Kurs nomi <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="Frontend dasturlash"
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Filiallar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Kurs mavjud bo'ladigan filiallar</Label>
                  <button
                    type="button"
                    onClick={selectAllBranches}
                    className="text-[13px] text-purple-600 hover:underline">
                    Hammasini tanlash
                  </button>
                </div>
                <div className="flex flex-col gap-2 border rounded-md p-3 max-h-[130px] overflow-y-auto">
                  {branches?.map((branch: any) => (
                    <label
                      key={branch.id}
                      className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <Checkbox
                        checked={selectedBranches.includes(branch.id)}
                        onCheckedChange={() => toggleBranch(branch.id)}
                      />

                      {branch.name}
                    </label>
                  ))}
                </div>
                {errors.branchId && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.branchId.message}
                  </p>
                )}
              </div>

              {/* Kurs kategoriyasi */}
              <div className="">
                <Label>Kurs kategoriyasi</Label>
                <Select
                  onValueChange={(v) => setValue("categoryId", Number(v))}
                  defaultValue={String(data?.categoryId || "")}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Tanlang" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoriesData?.data?.map((category: any) => (
                      <SelectItem key={category.id} value={String(category.id)}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.categoryId && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.categoryId.message}
                  </p>
                )}
              </div>

              {/* Dars davomiyligi */}
              <div>
                <Label className="block mb-2">
                  Dars davomiyligi <span className="text-red-500">*</span>
                </Label>
                <Select
                  onValueChange={(v) => setValue("durationMinut", Number(v))}
                  defaultValue={String(data?.durationMinut || "")}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Tanlang" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 daqiqa</SelectItem>
                    <SelectItem value="45">45 daqiqa</SelectItem>
                    <SelectItem value="60">60 daqiqa</SelectItem>
                    <SelectItem value="90">90 daqiqa</SelectItem>
                    <SelectItem value="120">120 daqiqa</SelectItem>
                    <SelectItem value="180">180 daqiqa</SelectItem>
                    <SelectItem value="240">240 daqiqa</SelectItem>
                  </SelectContent>
                </Select>
                {errors.durationMinut && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.durationMinut.message}
                  </p>
                )}
              </div>

              {/* Kurs davomiyligi */}
              <div>
                <Label className="block mb-2">
                  Kurs davomiyligi <span className="text-red-500">*</span>
                </Label>
                <Select
                  onValueChange={(v) => setValue("durationMonths", Number(v))}
                  defaultValue={String(data?.durationMonths || "")}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Tanlang" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 oy</SelectItem>
                    <SelectItem value="2">2 oy</SelectItem>
                    <SelectItem value="3">3 oy</SelectItem>
                    <SelectItem value="6">6 oy</SelectItem>
                    <SelectItem value="9">9 oy</SelectItem>
                    <SelectItem value="10">10 oy</SelectItem>
                    <SelectItem value="12">12 oy</SelectItem>
                    <SelectItem value="24">24 oy</SelectItem>
                  </SelectContent>
                </Select>
                {errors.durationMonths && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.durationMonths.message}
                  </p>
                )}
              </div>

              {/* Narxi */}
              <div>
                <Label htmlFor="price" className="block mb-2">
                  Narxi <span className="text-red-500">*</span>
                </Label>

                <Input
                  id="price"
                  type="text"
                  inputMode="numeric"
                  placeholder="Masalan: 500,000"
                  value={
                    Number(watch("price")) === 0 || watch("price") === null
                      ? ""
                      : Number(watch("price")).toLocaleString("uz-UZ")
                  }
                  onChange={(e) => {
                    // faqat raqamlarni ajratamiz
                    const raw = e.target.value.replace(/\D/g, "");
                    const numericValue = raw;
                    setValue("price", numericValue, { shouldValidate: true });
                  }}
                />

                {errors.price && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.price.message}
                  </p>
                )}
              </div>

              {/* Tavsif */}
              <div>
                <Label htmlFor="description" className="block mb-2">
                  Tavsif
                </Label>
                <Textarea
                  id="description"
                  placeholder="Kurs haqida qisqacha ma'lumot yozing"
                  {...register("description")}
                />
              </div>

              {/* Rangi */}
              <div>
                <Label>Rangi</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {[
                    "#000000",
                    "#6B21A8",
                    "#B42318",
                    "#B54708",
                    "#067647",
                    "#026AA2",
                    "#0F766E",
                    "#6D28D9",
                    "#BE185D",
                  ].map((color) => (
                    <div
                      key={color}
                      onClick={() => setValue("color", color)}
                      className={`w-7 h-7 rounded-full cursor-pointer transition-all ${
                        selectedColor === color
                          ? "ring-2 ring-purple-600 ring-offset-2"
                          : "hover:ring-2 hover:ring-gray-300"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                {errors.color && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.color.message}
                  </p>
                )}
                <br /> <hr /> <br />
                {errorMessage && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle size={12} />
                    {errorMessage}
                  </p>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3 shrink-0">
              <Button
                type="button"
                onClick={handleClose}
                variant="outline"
                disabled={isLoading}>
                Bekor qilish
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50">
                {isLoading ? "Saqlanmoqda..." : "Saqlash"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
