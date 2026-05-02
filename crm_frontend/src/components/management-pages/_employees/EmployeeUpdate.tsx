import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PatternFormat } from "react-number-format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  X,
  Mail,
  Upload,
  Pencil,
  Calendar as CalendarIcon,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { BASE_URL_FILE } from "@/lib/constants";
import { toast } from "sonner";
import { splitFullName } from "@/lib/utils";
import {
  useGetEmployeeByIdQuery,
  useUpdateEmployeeMutation,
} from "@/features/employees/employeesApi";
import { useGetRolePermissionsByBranchQuery } from "@/features/role-permission/roleApi";
import { useAuth } from "@/contexts/AuthContext";

// ─── Schema ────────────────────────────────────────────────────────────────
const schema = z.object({
  name: z.string().min(2, "FIO kamida 2 ta belgi kiritilishi kerak"),
  email: z.string().email("To'g'ri email kiriting"),
  phone: z.string().min(9, "Telefon raqam to'liq kiriting"),
  birthDay: z.date().optional(),
  role: z.string().min(1, "Lavozimni tanlash shart"),
  photo: z.instanceof(File).optional().nullable(),
  password: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

// ─── Yordamchi ─────────────────────────────────────────────────────────────
/** API dan kelgan "+998901234567" ni PatternFormat uchun faqat 9 xonaga aylantirish */
function toInputPhone(phone: string): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  // Agar 998 bilan boshlansa, oxirgi 9 raqamni olish
  if (digits.startsWith("998") && digits.length >= 12) {
    return digits.slice(3); // 998 ni olib tashlab 9 ta raqam
  }
  return digits;
}

/** Forma telefoni → API format: 998XXXXXXXXX */
function toApiPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("998")) return digits;
  return `998${digits}`;
}

function formatDateForApi(date: Date): string {
  return date.toISOString().split("T")[0];
}

// ─── Component ─────────────────────────────────────────────────────────────
export default function EmployeeUpdate({
  employeeId,
  initialData,
  trigger,
  onClose,
  isForcedOpen,
}: {
  employeeId: number;
  initialData?: any; // EmployeeHeader dan darhol berilgan data
  trigger?: React.ReactNode;
  onClose?: () => void;
  isForcedOpen?: boolean;
}) {
  const [open, setOpen] = useState(false);
  
  useEffect(() => {
    if (isForcedOpen !== undefined) {
      setOpen(isForcedOpen);
    }
  }, [isForcedOpen]);

  // ... (existing state)
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const { branchId } = useAuth();

  // API dan xodim ma'lumotlarini olish
  const {
    data: employeeData,
    isLoading: isLoadingEmployee,
    refetch,
  } = useGetEmployeeByIdQuery(employeeId, { skip: !open || !employeeId });

  // Branch lavozimlarini olish (EmployeeCreate kabi)
  const { data: rolesResponse } = useGetRolePermissionsByBranchQuery(branchId);
  const rolesData = Array.isArray(rolesResponse?.data)
    ? rolesResponse.data
    : rolesResponse?.data
      ? [rolesResponse.data]
      : [];

  const [updateEmployee, { isLoading: isSaving }] = useUpdateEmployeeMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  // ─── Ma'lumotlarni formaga yuklash ─────────────────────────────────────
  useEffect(() => {
    if (!open) return;

    // Birinchi navbatda initialData (EmployeeHeader dan) ishlatamiz — tezroq
    const source = employeeData?.data ?? initialData?.data ?? initialData;
    if (source) {
      reset({
        name: source.name || "",
        email: source.email || "",
        phone: toInputPhone(source.phone || ""),
        birthDay: source.birthDay ? new Date(source.birthDay) : undefined,
        role: source.role || "",
        photo: undefined,
        password: "",
      });
      setImagePreview(source.photo ? `${BASE_URL_FILE}/${source.photo}` : "");
      setSelectedFile(null);
    }
  }, [open, employeeData, initialData, reset]);

  // Barcha mavjud lavozimlar + xodimning o'zini lavozimini birlashtirish
  const source = employeeData?.data ?? initialData?.data ?? initialData;
  const empRole = source?.role || "";
  const combinedRoles = [
    ...rolesData,
    // Employee roli rolesData da yo'q bo'lsa qo'shamiz
    ...(empRole && !rolesData.some((r: any) => r.name === empRole)
      ? [{ id: 0, name: empRole }]
      : []),
  ];

  const handleOpen = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setOpen(true);
    setServerError(null);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedFile(null);
    setImagePreview("");
    setServerError(null);
    reset();
    if (onClose) onClose();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  // ─── Submit ───────────────────────────────────────────────────────────
  const onSubmit = async (data: FormValues) => {
    try {
      setServerError(null);
      const formData = new FormData();

      const { first_name, last_name } = splitFullName(data.name);
      formData.append("first_name", first_name);
      formData.append("last_name", last_name);
      
      formData.append("email", data.email.trim());
      formData.append("phone", toApiPhone(data.phone));
      formData.append("role", data.role);

      if (data.birthDay) {
        formData.append("birthDay", formatDateForApi(data.birthDay));
      }

      if (data.password) {
        formData.append("password", data.password);
      }

      if (selectedFile) {
        formData.append("photo", selectedFile);
      }

      await updateEmployee({ id: employeeId, formData }).unwrap();
      toast.success("Xodim muvaffaqiyatli yangilandi!");
      handleClose();
      refetch();
    } catch (err: any) {
      const rawMsg = err?.data?.message || err?.message || "Xatolik yuz berdi";
      const msg = Array.isArray(rawMsg) ? rawMsg.join(", ") : String(rawMsg);
      setServerError(msg);
      toast.error(msg);
    }
  };

  return (
    <>
      {trigger ? (
        <div onClick={handleOpen} className="w-full h-full cursor-pointer">
          {trigger}
        </div>
      ) : (
        <button
          onClick={handleOpen}
          className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
        >
          <Pencil size={18} />
        </button>
      )}

      {open && (
        <div onClick={handleClose} className="fixed inset-0 bg-black/40 z-40" />
      )}

      <div
        className={`fixed top-0 h-screen w-[420px] bg-white shadow-2xl z-50 flex flex-col transition-all duration-300 ease-out ${open ? "right-0" : "-right-[480px]"
          }`}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-200 flex items-start justify-between shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Xodimni yangilash</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {employeeData?.data?.name || "Xodim"} ma'lumotlarini tahrirlang
            </p>
          </div>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        {isLoadingEmployee ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

              {/* FIO */}
              <div>
                <Label className="text-sm font-medium text-gray-700 block mb-2">
                  FIO <span className="text-red-500">*</span>
                </Label>
                <Input
                  {...register("name")}
                  placeholder="Ism familiya"
                  className={errors.name ? "border-red-500" : ""}
                />
                {errors.name && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle size={12} /> {errors.name.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <Label className="text-sm font-medium text-gray-700 block mb-2">
                  Email <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    {...register("email")}
                    type="email"
                    placeholder="email@example.com"
                    className={`pl-10 ${errors.email ? "border-red-500" : ""}`}
                  />
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>
                {errors.email && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle size={12} /> {errors.email.message}
                  </p>
                )}
              </div>

              {/* Telefon */}
              <div>
                <Label className="text-sm font-medium text-gray-700 block mb-2">
                  Telefon raqam <span className="text-red-500">*</span>
                </Label>
                <Controller
                  control={control}
                  name="phone"
                  render={({ field }) => (
                    <PatternFormat
                      format="+998 ## ### ## ##"
                      mask="_"
                      value={field.value}
                      onValueChange={(values) => field.onChange(values.value)}
                      customInput={Input}
                      placeholder="+998 __ ___ __ __"
                      className={errors.phone ? "border-red-500" : ""}
                      getInputRef={field.ref}
                    />
                  )}
                />
                {errors.phone && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle size={12} /> {errors.phone.message}
                  </p>
                )}
              </div>

              {/* Tug'ilgan sana */}
              <div>
                <Label className="text-sm font-medium text-gray-700 block mb-2">
                  Tug'ilgan sana
                </Label>
                <Controller
                  control={control}
                  name="birthDay"
                  render={({ field }) => (
                    <div className="relative">
                      <Input
                        value={field.value ? field.value.toLocaleDateString("uz-UZ") : ""}
                        placeholder="Sanani tanlang"
                        readOnly
                        className="pr-10"
                      />
                      <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                          >
                            <CalendarIcon size={16} />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="end">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            captionLayout="dropdown"
                            onSelect={(date) => {
                              field.onChange(date);
                              setCalendarOpen(false);
                            }}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1920-01-01")
                            }
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  )}
                />
              </div>

              {/* Parol */}
              <div>
                <Label className="text-sm font-medium text-gray-700 block mb-2">
                  Parol (ixtiyoriy)
                </Label>
                <Input
                  {...register("password")}
                  type="text"
                  placeholder="Yangi parol kiriting"
                  className={errors.password ? "border-red-500" : ""}
                />
                {errors.password && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle size={12} /> {errors.password.message}
                  </p>
                )}
              </div>

              {/* Lavozim — branch dan mavjud rollar */}
              <div>
                <Label className="text-sm font-medium text-gray-700 block mb-2">
                  Lavozim <span className="text-red-500">*</span>
                </Label>
                <Controller
                  control={control}
                  name="role"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={`w-full ${errors.role ? "border-red-500" : ""}`}>
                        <SelectValue placeholder="Lavozimni tanlang" />
                      </SelectTrigger>
                      <SelectContent>
                        {combinedRoles.map((r: any) => (
                          <SelectItem key={r.id ?? r.name} value={r.name}>
                            {r.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.role && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle size={12} /> {errors.role.message}
                  </p>
                )}
              </div>

              {/* Surati */}
              <div>
                <Label className="text-sm font-medium text-gray-700 block mb-2">
                  Surati
                </Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-5 text-center hover:border-gray-400 transition-colors">
                  {imagePreview ? (
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-36 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => { setSelectedFile(null); setImagePreview(""); }}
                        className="absolute top-2 right-2 bg-white rounded-full p-1 shadow hover:bg-gray-100"
                      >
                        <X size={14} className="text-gray-600" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-center mb-2">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                          <Upload size={18} className="text-gray-500" />
                        </div>
                      </div>
                      <label className="text-sm text-purple-600 font-semibold cursor-pointer hover:text-purple-700">
                        Rasm yuklash
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP (max 5MB)</p>
                    </>
                  )}
                </div>
              </div>

              {/* Server xato */}
              {serverError && (
                <div className="rounded-lg bg-red-50 p-3 border border-red-200">
                  <p className="text-xs text-red-600 flex items-start gap-1">
                    <AlertCircle size={14} className="mt-0.5 shrink-0" />
                    {serverError}
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 shrink-0">
              <Button type="button" variant="outline" onClick={handleClose}>
                Bekor qilish
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Saqlanmoqda...
                  </>
                ) : (
                  "Saqlash"
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
