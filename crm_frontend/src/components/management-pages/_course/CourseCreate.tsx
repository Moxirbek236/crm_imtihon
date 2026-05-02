import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Plus from "../../svg/Plus";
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
import { useCreateCourseMutation } from "@/features/courses/courseApi";
import { toast } from "sonner";
import { courseSchema, type CourseFormData } from "@/zodSchemas/courseSchema";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useGetAllCourseCategoriesQuery } from "@/features/course-category/course-categoryApi";
import { AlertCircle } from "lucide-react";
import { COLORS } from "@/lib/constants";

export default function CourseCreate() {
  const [open, setOpen] = useState(false);
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const { data: branches } = useGetBranchIdNamesQuery("ACTIVE");
  const [createCourse, { isLoading }] = useCreateCourseMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 🔹 Select'larni tozalash uchun key state
  const [selectKey, setSelectKey] = useState(0);

  const {
    data,
    isLoading: isCourseCategoriesLoading,
    isError: isCourseCategoriesError,
  } = useGetAllCourseCategoriesQuery(branchId, { skip: !branchId });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      name: "",
      price: "",
      durationMinut: 0,
      durationMonths: 0,
      description: "",
      categoryId: 0,
      color: "#000000",
      branchId: [],
    },
  });

  const selectedBranches = watch("branchId");
  const selectedColor = watch("color");

  // 🔹 Checkbox boshqarish
  const toggleBranch = (id: number) => {
    const current = watch("branchId");
    const newValue = current.includes(id)
      ? current.filter((b) => b !== id)
      : [...current, id];
    setValue("branchId", newValue);
  };

  // 🔹 Hammasini tanlash
  const selectAllBranches = () => {
    if (selectedBranches.length === branches?.length) {
      setValue("branchId", []);
    } else {
      setValue("branchId", branches?.map((b: any) => b.id) || []);
    }
  };

  // 🔹 Formani to'liq tozalash funksiyasi
  const resetForm = () => {
    reset({
      name: "",
      price: "",
      durationMinut: 0,
      durationMonths: 0,
      description: "",
      categoryId: 0,
      color: "#000000",
      branchId: [],
    });
    setSelectKey((prev) => prev + 1); // Select'larni tozalash uchun
    setErrorMessage(null);
  };

  const onSubmit = async (data: CourseFormData) => {
    try {
      setErrorMessage(null);
      await createCourse(data).unwrap();
      resetForm();
      toast.success("Kurs muvaffaqiyatli qo'shildi!");
      setOpen(false);
    } catch (error: any) {
      console.error("xato:", error);

      const message =
        error?.data?.message || error?.message || "xatolik yuz berdi";

      toast.error(message);
      setErrorMessage(message);
    }
  };

  useEffect(() => {
    if (open) {
      resetForm();
    }
  }, [open]);

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 h-10 rounded-lg">
        <Plus color="white" />
        Kurs qo'shish
      </Button>

      {open && (
        <div onClick={() => setOpen(false)} className="fixed inset-0 z-40" />
      )}

      <div
        className={`fixed top-0 h-screen w-[372px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[480px]"
        }`}>
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="px-6 pt-5 pb-4 border-b border-gray-200 flex items-start justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Kurs qo'shish
            </h2>
            <button
              onClick={() => setOpen(false)}
              className="text-gray-500 hover:text-gray-700 text-2xl leading-none">
              ×
            </button>
          </div>

          {/* Content */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="p-6 flex-1 overflow-y-auto space-y-4">
            {/* Kurs nomi */}
            <div>
              <Label>Nomi</Label>
              <Input placeholder="Kurs nomi" {...register("name")} />
              {errors.name && (
                <p className="text-red-500 text-sm">{errors.name.message}</p>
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
            <div>
              <Label>Kurs kategoriyasi</Label>
              <Select
                key={`category-${selectKey}`}
                value={
                  watch("categoryId") === 0
                    ? undefined
                    : String(watch("categoryId"))
                }
                onValueChange={(v) => setValue("categoryId", Number(v))}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {data?.data?.map((category: any) => (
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

            {/* Dars davomiyligi (minut) */}
            <div>
              <Label>Dars davomiyligi (min)</Label>
              <Select
                key={`duration-minut-${selectKey}`}
                value={
                  watch("durationMinut") === 0
                    ? undefined
                    : String(watch("durationMinut"))
                }
                onValueChange={(v) => setValue("durationMinut", Number(v))}>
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

            {/* Kurs davomiyligi (oy) */}
            <div>
              <Label>Kurs davomiyligi (oy)</Label>
              <Select
                key={`duration-months-${selectKey}`}
                value={
                  watch("durationMonths") === 0
                    ? undefined
                    : String(watch("durationMonths"))
                }
                onValueChange={(v) => setValue("durationMonths", Number(v))}>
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

            {/* Narx */}
            <div>
              <Label>Narx</Label>
              <Input
                placeholder="Masalan: 250000"
                value={
                  watch("price") === null ||
                  watch("price") === undefined ||
                  watch("price") === ""
                    ? ""
                    : Number(watch("price")).toLocaleString("uz-UZ")
                }
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, ""); // faqat raqamlar
                  const numericValue = raw === "" ? "" : Number(raw);
                  setValue("price", numericValue.toString(), {
                    shouldValidate: true,
                  });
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
              <Label>Tavsif</Label>
              <Textarea
                placeholder="Kurs haqida qisqacha..."
                {...register("description")}
              />
            </div>

            {/* Rang tanlash */}
            <div>
              <Label>Rangi</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {COLORS.map((color) => (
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
              <br />
              <hr />
              <br />
              {errorMessage && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errorMessage}
                </p>
              )}
            </div>
            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
              <Button
                type="button"
                onClick={() => setOpen(false)}
                variant="outline">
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
