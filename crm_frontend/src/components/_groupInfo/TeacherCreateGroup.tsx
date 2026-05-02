import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import { PatternFormat } from "react-number-format";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  X,
  Mail,
  Upload,
  Plus,
  Calendar as CalendarIcon,
  AlertCircle,
} from "lucide-react";
import { useCreateTeacherMutation } from "@/features/teacher/teacherApi";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import {
  teacherCreateSchema,
  type TeacherCreateInput,
} from "@/zodSchemas/teacherSchema";
import { toast } from "sonner";
import AttachToGroupModal from "../_groups/AttachToGroupModal";
import { useCounterStore } from "@/zustandStore/store";
import { splitFullName } from "@/lib/utils";

function formatDate(date: Date | undefined): string {
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function TeacherCreateGroup() {
  const [open, setOpen] = useState<boolean>(false);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [birthdayOpen, setBirthdayOpen] = useState(false);
  const [selectedGroups, setSelectedGroups] = useState<any[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [birthdayMonth, setBirthdayMonth] = useState<Date | undefined>(
    undefined
  );
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const [createTeacher, { isLoading }] = useCreateTeacherMutation();
  const { count, increment } = useCounterStore();

  const handleRemoveGroup = (id: number) => {
    const filteredGroups = selectedGroups.filter((group) => group.id !== id);
    setSelectedGroups(filteredGroups);
  };

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<TeacherCreateInput>({
    resolver: zodResolver(teacherCreateSchema),
    defaultValues: {
      phone: "",
      email: "",
      fullname: "",
      address: "",
      password: "",
      gender: undefined,
      description: "",
    },
    mode: "onChange",
  });

  const handleOpen = (): void => setOpen(true);

  const handleClose = (): void => {
    setOpen(false);
    reset(
      {
        phone: "",
        email: "",
        fullname: "",
        address: "",
        password: "",
        gender: undefined,
        description: "",
      },
      { keepDirtyValues: true }
    );
    setImagePreview("");
    setBirthdayMonth(undefined);
    selectedGroups.length = 0;
    setErrorMessage(null);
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

  const onSubmit = async (data: TeacherCreateInput): Promise<void> => {
    try {
      setErrorMessage(null); // eski xabarni tozalaymiz
      const formData = new FormData();

      const cleanPhone = data.phone.replace(/\s/g, "").replace("+", "");
      formData.append("phone", cleanPhone);
      if (data.email) {
        formData.append("email", data.email);
      }
      const { first_name, last_name } = splitFullName(data.fullname);
      formData.append("first_name", first_name);
      formData.append("last_name", last_name);
      formData.append("address", data.address);
      formData.append("password", data.password);

      if (data.photo) {
        formData.append("photo", data.photo);
      }

      await createTeacher(formData).unwrap();
      increment();
      toast.success("O'qituvchi muvaffaqiyatli qo'shildi");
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
      <Button
        onClick={handleOpen}
        className="flex items-center text-[14px] gap-[6px] duration-300 bg-[white] text-black hover:bg-[white] hover:text-black hover:shadow-none rounded-lg px-[16px] py-[10px]">
        <Plus color="black" />
        O'qituvchi qo'shish
      </Button>

      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[352px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[448px]"
        }`}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex h-full flex-col">
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  O'qituvchi qo'shish
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Bu yerda siz yangi o'qituvchi qo'shishingiz mumkin.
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
                Telefon raqam <span className="text-red-500">*</span>
              </Label>
              <Controller
                control={control}
                name="phone"
                render={({ field }) => (
                  <PatternFormat
                    {...field}
                    format="+998 ## ### ## ##"
                    mask="_"
                    value={field.value}
                    onValueChange={(values) => {
                      field.onChange(values.value);
                    }}
                    customInput={Input}
                    id="phone"
                    type="text"
                    placeholder="+998 ## ### ## ##"
                    className={errors.phone ? "border-red-500" : ""}
                  />
                )}
              />
              {errors.phone && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <Label
                htmlFor="email"
                className="text-sm font-medium text-gray-700 block mb-2">
                Mail <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="example@gmail.com"
                  className={`pl-10 ${errors.email ? "border-red-500" : ""}`}
                />
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <Label
                htmlFor="fullname"
                className="text-sm font-medium text-gray-700 block mb-2">
                O'qituvchi FIO <span className="text-red-500">*</span>
              </Label>
              <Input
                id="fullname"
                type="text"
                {...register("fullname")}
                placeholder="Ism Familiya Otasining ismi"
                className={errors.fullname ? "border-red-500" : ""}
              />
              {errors.fullname && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.fullname.message}
                </p>
              )}
            </div>

            <div>
              <Label
                htmlFor="address"
                className="text-sm font-medium text-gray-700 block mb-2">
                Manzil <span className="text-red-500">*</span>
              </Label>
              <Input
                id="address"
                type="text"
                {...register("address")}
                placeholder="Manzilni kiriting"
                className={errors.address ? "border-red-500" : ""}
              />
              {errors.address && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.address.message}
                </p>
              )}
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-2">
                Tug'ilgan sana <span className="text-red-500">*</span>
              </Label>
              <Controller
                control={control}
                name="birthday"
                render={({ field }) => (
                  <Popover open={birthdayOpen} onOpenChange={setBirthdayOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className={`w-full justify-start text-left font-normal ${
                          !field.value && "text-muted-foreground"
                        } ${errors.birthday ? "border-red-500" : ""}`}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value
                          ? formatDate(field.value)
                          : "Sanani tanlang"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={(date) => {
                          field.onChange(date);
                          setBirthdayOpen(false);
                        }}
                        captionLayout="dropdown"
                        month={birthdayMonth}
                        onMonthChange={setBirthdayMonth}
                        disabled={(date) =>
                          date > new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                )}
              />
              {errors.birthday && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.birthday.message}
                </p>
              )}
            </div>

            <div>
              <Label
                htmlFor="password"
                className="text-sm font-medium text-gray-700 block mb-2">
                Parol <span className="text-red-500">*</span>
              </Label>
              <Input
                id="password"
                type="text"
                {...register("password")}
                placeholder="Parol kiriting"
                className={errors.password ? "border-red-500" : ""}
              />
              {errors.password && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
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
                <AttachToGroupModal setSelectedGroups={setSelectedGroups} />
              </div>
            </div>

            {/* Jinsi */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-3">
                Jinsi <span className="text-red-500">*</span>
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
                      <RadioGroupItem value="MALE" id="male" />
                      <Label
                        htmlFor="male"
                        className="font-normal cursor-pointer">
                        Erkak
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="FEMALE" id="female" />
                      <Label
                        htmlFor="female"
                        className="font-normal cursor-pointer">
                        Ayol
                      </Label>
                    </div>
                  </RadioGroup>
                )}
              />
              {errors.gender && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.gender.message}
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
              className="px-4 py-2.5 text-sm font-semibold bg-purple-600 hover:bg-purple-700 text-white disabled:bg-purple-400">
              {isLoading ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
