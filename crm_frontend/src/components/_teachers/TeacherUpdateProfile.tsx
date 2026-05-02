import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  X,
  Mail,
  Upload,
  Pencil,
  Calendar as CalendarIcon,
  AlertCircle,
} from "lucide-react";
import { useUpdateTeacherMutation } from "@/features/teacher/teacherApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { toast } from "sonner";
import {
  updateTeacherSchema,
  type UpdateTeacherFormData,
} from "@/zodSchemas/teacherSchema";
import AttachToGroupModal from "../_groups/AttachToGroupModal";

function formatDate(date: Date | undefined) {
  if (!date) {
    return "";
  }
  return date.toISOString().split("T")[0];
}

export default function TeacherUpdate({ teacher }: { teacher: any }) {
  const [open, setOpen] = useState<boolean>(false);
  const [birthdayOpen, setBirthdayOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [birthdayMonth, setBirthdayMonth] = useState<Date | undefined>(
    teacher.birthday ? new Date(teacher.birthday) : undefined
  );
  const [imagePreview, setImagePreview] = useState<string>(
    teacher.photo ? BASE_URL_FILE + teacher.photo : ""
  );
  const [selectedGroups, setSelectedGroups] = useState<any[]>(
    teacher.groups || []
  );

  const [updateTeacher, { isLoading }] = useUpdateTeacherMutation();

  const handleRemoveGroup = (id: number) => {
    const filteredGroups = selectedGroups.filter((group) => group.id !== id);
    setSelectedGroups(filteredGroups);
  };

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<UpdateTeacherFormData>({
    resolver: zodResolver(updateTeacherSchema),
    defaultValues: {
      phone: "+" + teacher.phone || "",
      email: teacher.email || "",
      fullname: teacher.fullname || "",
      gender: teacher.gender || "MALE",
      birthday: teacher.birthday ? new Date(teacher.birthday) : undefined,
      groupSearch: "",
      password: teacher.password || "",
    },
  });

  const handleOpen = (): void => setOpen(true);
  const handleClose = (): void => {
    setOpen(false);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue("photo", file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: UpdateTeacherFormData): Promise<void> => {
    try {
      setErrorMessage(null); // eski xabarni tozalaymiz

      const formData = new FormData();
      formData.append("phone", data.phone.slice(1));
      formData.append("email", data.email);
      formData.append("fullname", data.fullname);
      formData.append("gender", data.gender);
      formData.append("birthday", formatDate(data.birthday));
      formData.append("password", data.password);
      if (selectedGroups?.length) {
        formData.append("group", selectedGroups.map((g) => g.id).join(","));
      }

      if (data.photo) {
        formData.append("photo", data.photo);
      } else {
        formData.append("photo", "");
      }

      await updateTeacher({ id: teacher.id, formData }).unwrap();

      handleClose();
      toast.success("O'qituvchi muvaffaqiyatli yangilandi");
    } catch (error) {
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
      <button
        onClick={handleOpen}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white/90 backdrop-blur-sm border border-white/60 rounded-lg shadow hover:bg-white transition-colors cursor-pointer">
        <Pencil size={14} />
        <span className="hidden sm:inline">Tahrirlash</span>
      </button>

      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[352px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[448px]"
        }`}>
        <form
          autoComplete="off"
          onSubmit={handleSubmit(onSubmit)}
          className="flex h-full flex-col">
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  O'qituvchini yangilash
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Bu yerda siz o'qituvchini yangilashingiz mumkin.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            <div>
              <Label
                htmlFor="phone"
                className="text-sm font-medium text-gray-700 block mb-2">
                Telefon raqam
              </Label>
              <Input
                id="phone"
                type="text"
                {...register("phone")}
                placeholder="+998"
                className={errors.phone ? "border-red-500" : ""}
              />
              {errors.phone && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <Label
                htmlFor="email"
                className="text-sm font-medium text-gray-700 block mb-2">
                Mail
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="Elektron pochtani kiriting"
                  className={`pl-10 ${errors.email ? "border-red-500" : ""}`}
                />
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <Label
                htmlFor="fullname"
                className="text-sm font-medium text-gray-700 block mb-2">
                O'qituvchi FIO
              </Label>
              <Input
                id="fullname"
                type="text"
                {...register("fullname")}
                placeholder="Ma'lumotni kiriting"
                className={errors.fullname ? "border-red-500" : ""}
              />
              {errors.fullname && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.fullname.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <Label
                htmlFor="birthday"
                className="text-sm font-medium text-gray-700">
                Tug'ilgan sana
              </Label>
              <Controller
                control={control}
                name="birthday"
                render={({ field }) => (
                  <div className="relative flex gap-2">
                    <Input
                      id="birthday"
                      value={
                        field.value
                          ? field.value.toLocaleDateString("uz-UZ")
                          : ""
                      }
                      placeholder="Sanani tanlang"
                      className={`bg-background pr-10 ${
                        errors.birthday ? "border-red-500" : ""
                      }`}
                      readOnly
                    />
                    <Popover open={birthdayOpen} onOpenChange={setBirthdayOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          className="absolute top-1/2 right-2 size-6 -translate-y-1/2">
                          <CalendarIcon className="size-3.5" />
                          <span className="sr-only">Sanani tanlang</span>
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-auto overflow-hidden p-0"
                        align="end"
                        alignOffset={-8}
                        sideOffset={10}>
                        <Calendar
                          mode="single"
                          selected={field.value}
                          captionLayout="dropdown"
                          month={birthdayMonth}
                          onMonthChange={setBirthdayMonth}
                          onSelect={(date) => {
                            field.onChange(date);
                            setBirthdayOpen(false);
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                )}
              />
              {errors.birthday && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.birthday.message}
                </p>
              )}
            </div>
            <div>
              <Label
                htmlFor="password"
                className="text-sm font-medium text-gray-700 block mb-2">
                Parol
              </Label>
              <Input
                autoComplete="off"
                id="password"
                type="text"
                {...register("password")}
                placeholder="Ma'lumotni kiriting"
                className={errors.password ? "border-red-500" : ""}
              />
              {errors.password && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>
            {/* Groups */}
            <div>
              <h2 className="text-sm">Guruhlar</h2>
              {selectedGroups?.length && (
                <ul className="p-2 shadow-sm rounded-md flex flex-wrap gap-2">
                  {selectedGroups?.map((group) => (
                    <li className="relative group">
                      <span className="bg-white p-1 shadow-sm rounded-md text-sm">
                        {group.name}
                      </span>
                      <div
                        onClick={() => handleRemoveGroup(group.id)}
                        className="absolute -top-1.5 -right-1 bg-yellow-500 h-3 w-3 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer">
                        <X className="h-2" />
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div>
                <AttachToGroupModal
                  setSelectedGroups={setSelectedGroups}
                  selectedGroups={selectedGroups}
                />
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-3">
                Jinsi
              </Label>
              <Controller
                control={control}
                name="gender"
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className="flex justify-around gap-4 bg-[#F9FAFB] w-[193px] py-2 px-5 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="MALE" id="update-profile-male" />
                      <Label
                        htmlFor="update-profile-male"
                        className="font-normal cursor-pointer">
                        Erkak
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="FEMALE" id="update-profile-female" />
                      <Label
                        htmlFor="update-profile-female"
                        className="font-normal cursor-pointer">
                        Ayol
                      </Label>
                    </div>
                  </RadioGroup>
                )}
              />
              {errors.gender && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.gender.message}
                </p>
              )}
            </div>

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
            </div>
            {errorMessage && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle size={12} />
                {errorMessage}
              </p>
            )}
          </div>

          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <Button
              type="button"
              onClick={handleClose}
              variant="outline"
              className="px-4 py-2.5 text-sm font-semibold text-gray-700 border-gray-300 hover:bg-gray-50">
              Bekor qilish
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2.5 text-sm font-semibold bg-purple-600 hover:bg-purple-700 text-white">
              {isLoading ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
