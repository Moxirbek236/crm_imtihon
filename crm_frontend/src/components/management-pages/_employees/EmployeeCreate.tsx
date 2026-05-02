import { useState, type ChangeEvent } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateEmployeeMutation } from "@/features/employees/employeesApi";
import { useGetRolePermissionsByBranchQuery } from "@/features/role-permission/roleApi";
import { useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Upload, X, AlertCircle, Plus, RefreshCcw } from "lucide-react";
import {
  employeeCreateSchema,
  type EmployeeCreateInput,
} from "@/zodSchemas/employeSchema";
import type { RootState } from "@/app/store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PhoneInput, { cleanPhoneNumber } from "../../customUI/PhoneInput";
import { splitFullName } from "@/lib/utils";

export default function EmployeeCreateDrawer() {
  const [open, setOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const { data: roles, refetch } = useGetRolePermissionsByBranchQuery(branchId);
  const rolesData = Array.isArray(roles?.data)
    ? roles.data
    : roles?.data
    ? [roles.data]
    : [];

  const [createEmployee, { isLoading }] = useCreateEmployeeMutation();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    reset,
  } = useForm<EmployeeCreateInput>({
    resolver: zodResolver(employeeCreateSchema),
  });

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue("photo", file);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result)
          setImagePreview(event.target.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClose = () => {
    setOpen(false);
    reset();
    setImagePreview("");
  };

  const onSubmit = async (data: EmployeeCreateInput) => {
    try {
      setErrorMessage(null); // eski xabarni tozalaymiz
      const formData = new FormData();
      
      const { first_name, last_name } = splitFullName(data.fullname);
      formData.append("first_name", first_name);
      formData.append("last_name", last_name);
      
      formData.append("email", data.email);
      const cleanPhone = cleanPhoneNumber(data.phone);
      formData.append("phone", cleanPhone);
      formData.append("password", data.password);
      formData.append(
        "birthDay",
        data.birthday ? new Date(data.birthday).toISOString().split("T")[0] : ""
      );
      formData.append("branchIds", "1");
      formData.append("role", data.role);

      if (data.photo instanceof File) {
        formData.append("photo", data.photo);
      }

      await createEmployee(formData).unwrap();
      toast.success("Xodim muvaffaqiyatli qo'shildi!");
      handleClose();
    } catch (error: any) {
      console.error(" xato:", error);

      const message =
        error?.data?.message || error?.message || " xatolik yuz berdi"; // Toast va form ichida chiqaramiz

      toast.error(message);
      setErrorMessage(message);
    }
  };

  return (
    <>
      {/* Tugma */}
      <Button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 h-10 rounded-lg">
        <Plus size={16} /> Xodim qo'shish
      </Button>

      {/* Orqa fon */}
      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      {/* Drawer */}
      <div
        className={`fixed top-0 h-screen w-[420px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[480px]"
        }`}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex h-full flex-col">
          {/* Header */}
          <div className="px-6 pt-5 flex items-start justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Yangi Xodim qo'shish
            </h2>
            <button
              type="button"
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-700 text-xl leading-none">
              ×
            </button>
          </div>

          {/* Body */}
          <div className="p-6 flex-1 overflow-y-auto space-y-4">
            {/* Fullname */}
            <div>
              <Label>
                FIO <span className="text-red-500">*</span>
              </Label>
              <Input placeholder="Ism" {...register("fullname")} />
              {errors.fullname && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.fullname.message}
                </p>
              )}
            </div>
            {/* Email */}
            <div>
              <Label>
                Email <span className="text-red-500">*</span>
              </Label>
              <Input placeholder="admin@gmail.com" {...register("email")} />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.email.message}
                </p>
              )}
            </div>
            {/* Telefon */}
            <PhoneInput
              control={control}
              name="phone"
              label="Telefon raqam"
              required
              error={errors.phone}
            />
            {/* Birthday */}
            <div>
              <Label>Tug'ilgan sana</Label>
              <Controller
                name="birthday"
                control={control}
                render={({ field }) => <Input {...field} type="date" />}
              />
              {errors.birthday && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.birthday.message}
                </p>
              )}
            </div>
            {/* Parol */}
            <div>
              <Label>
                Parol <span className="text-red-500">*</span>
              </Label>
              <Input
                type="text"
                placeholder="Parol"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.password.message}
                </p>
              )}
            </div>
            {/* Role tanlash */}
            <div>
              <Label>
                Lavozim (Role){" "}
                <RefreshCcw
                  size={15}
                  className="cursor-pointer"
                  onClick={() => refetch()}
                />
                <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Tanlang" />
                    </SelectTrigger>
                    <SelectContent>
                      {rolesData.map((role) => (
                        <SelectItem key={role.id} value={role.name}>
                          {role.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />

              {errors.role && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.role.message}
                </p>
              )}
            </div>
            {/* Surati */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-2">
                Surati
              </Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-40 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setValue("photo", undefined);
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
                          accept="image/jpeg,image/png"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                      <span className="text-gray-600"> yoki yuklang</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      JPG yoki PNG (max. 800x800px)
                    </p>
                  </>
                )}
              </div>
              {errors.photo && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.photo.message}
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
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={handleClose}>
              Bekor qilish
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Yaratilmoqda..." : "Saqlash"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
