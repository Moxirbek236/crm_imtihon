import { useState, useEffect } from "react";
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
  Calendar as CalendarIcon,
  AlertCircle,
} from "lucide-react";

import {
  useUpdateSchoolTeacherMutation,
  useGetSingleSchoolTeacherQuery,
} from "@/features/teacher/teacherApi";

import { BASE_URL_FILE } from "@/lib/constants";
import { toast } from "sonner";
import {
  updateSchoolTeacherSchema,
  type SchoolTeacherUpdateInput,
  type UpdateTeacherFormData,
} from "@/zodSchemas/teacherSchema";
import AttachSubjectModal from "./AttachSubjectModal";
import { useAuth } from "@/contexts/AuthContext";

type Subject = {
  id: number;
  name: string;
  color: string;
  description: string;
  classes: number[];
};

export default function TeacherUpdateSchl({
  teacherId,
  open,
  setOpen,
}: {
  teacherId: number;
  open: boolean;
  setOpen: any;
}) {
  const { branchId } = useAuth();

  // Fetch teacher data
  const {
    data: teacherResponse,
    isLoading: isLoadingTeacher,
    error,
  } = useGetSingleSchoolTeacherQuery(Number(teacherId), {
    skip: !teacherId,
  });

  const teacher = teacherResponse?.data;

  const [birthdayOpen, setBirthdayOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [birthdayMonth, setBirthdayMonth] = useState<Date | undefined>(
    undefined,
  );
  const [imagePreview, setImagePreview] = useState<string>("");
  const [selectedSubjects, setSelectedSubjects] = useState<Subject[]>([]);

  const [updateSchoolTeacher, { isLoading: isUpdating }] =
    useUpdateSchoolTeacherMutation();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
  } = useForm<SchoolTeacherUpdateInput>({
    resolver: zodResolver(updateSchoolTeacherSchema),
    defaultValues: {
      phone: "",
      email: "",
      fullname: "",
      gender: "MALE",
      birthday: undefined,
      photo: null,
    },
  });

  // Initialize form when teacher data is loaded
  useEffect(() => {
    if (teacher) {
      reset({
        phone: teacher.phone ? "+" + teacher.phone : "",
        email: teacher.email || "",
        fullname: teacher.fullname || "",
        gender: teacher.gender || "MALE",
        birthday: teacher.birthday ? new Date(teacher.birthday) : undefined,
        photo: teacher.photo || null,
      });

      // Rasm
      setImagePreview(teacher.photo ? BASE_URL_FILE + teacher.photo : "");

      // Birthday month
      setBirthdayMonth(teacher.birthday ? new Date(teacher.birthday) : undefined);

      // Subjects
      if (teacher.classSubjects?.length || teacher.teacherSubjects?.length) {
        const subjectsSource = teacher.classSubjects || teacher.teacherSubjects;
        const seen = new Set<number>();
        const uniqueSubjects: Subject[] = [];
        for (const item of subjectsSource) {
          if (item?.subject && !seen.has(item.subject.id)) {
            seen.add(item.subject.id);
            uniqueSubjects.push({
              id: item.subject.id,
              name: item.subject.name,
              color: item.subject.color || "#6366f1",
              description: item.subject.description || "",
              classes: [],
            });
          }
        }
        setSelectedSubjects(uniqueSubjects);
      } else if (teacher.subjects?.length) {
        // Fallback for different API structure if necessary
        const uniqueSubjects = teacher.subjects.map((s: any) => ({
          id: s.id,
          name: s.name,
          color: s.color || "#6366f1",
          description: s.description || "",
          classes: [],
        }));
        setSelectedSubjects(uniqueSubjects);
      } else {
        setSelectedSubjects([]);
      }
    }
  }, [teacher, reset]);


  function formatDate(date: Date | undefined) {
    if (!date) return "";
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${year}-${month}-${day}`;
  }

  const handleRemoveSubject = (id: number) => {
    const filteredSubjects = selectedSubjects.filter(
      (subject) => subject.id !== id,
    );
    setSelectedSubjects(filteredSubjects);
  };

  const handleClose = (): void => {
    setOpen(false);
    setSelectedSubjects([]); // 👈 fanlarni tozalash
    setImagePreview(""); // 👈 rasmni tozalash
    reset();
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

  const onSubmit = async (data: SchoolTeacherUpdateInput): Promise<void> => {
    try {
      setErrorMessage(null);

      const formData = new FormData();
      // Only slice if it starts with + to avoid issues with already sliced data
      const formattedPhone = data.phone.startsWith("+") ? data.phone.slice(1) : data.phone;
      formData.append("phone", formattedPhone);
      formData.append("email", data.email || "");
      formData.append("fullname", data.fullname);
      formData.append("gender", data.gender);
      formData.append("birthday", formatDate(data.birthday));
      if (data.password) {
        formData.append("password", data.password);
      }

      if (selectedSubjects?.length) {
        const subjectIds = selectedSubjects.map((s) => s.id);
        formData.append("subject", subjectIds.join(","));
      }

      if (data.photo) {
        formData.append("photo", data.photo);
      }

      await updateSchoolTeacher({ id: teacher.id, formData }).unwrap();

      handleClose();
      toast.success("O'qituvchi muvaffaqiyatli yangilandi");
    } catch (error: any) {
      console.error("Xato:", error);

      const message =
        error?.data?.message || error?.message || "Xatolik yuz berdi";

      toast.error(message);
      setErrorMessage(message);
    }
  };

  // Show loading state
  if (isLoadingTeacher) {
    return (
      <>
        {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}
        <div
          className={`fixed top-0 h-screen w-[352px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${open ? "right-0" : "-right-[448px]"
            }`}
        >
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">Yuklanmoqda...</p>
          </div>
        </div>
      </>
    );
  }

  // Show error state
  if (error || !teacher) {
    return (
      <>
        {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}
        <div
          className={`fixed top-0 h-screen w-[352px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${open ? "right-0" : "-right-[448px]"
            }`}
        >
          <div className="flex items-center justify-center h-full">
            <p className="text-red-500">Ma'lumotlarni yuklashda xatolik</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[352px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${open ? "right-0" : "-right-[448px]"
          }`}
      >
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex h-full flex-col"
        >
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
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            <div>
              <Label
                htmlFor="phone"
                className="text-sm font-medium text-gray-700 block mb-2"
              >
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
                className="text-sm font-medium text-gray-700 block mb-2"
              >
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
                className="text-sm font-medium text-gray-700 block mb-2"
              >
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
                className="text-sm font-medium text-gray-700"
              >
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
                          ? `${String(field.value.getDate()).padStart(2, '0')}.${String(field.value.getMonth() + 1).padStart(2, '0')}.${field.value.getFullYear()}`
                          : ""
                      }
                      placeholder="Sanani tanlang"
                      className={`bg-background pr-10 ${errors.birthday ? "border-red-500" : ""
                        }`}
                      readOnly
                    />
                    <Popover open={birthdayOpen} onOpenChange={setBirthdayOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          className="absolute top-1/2 right-2 size-6 -translate-y-1/2"
                        >
                          <CalendarIcon className="size-3.5" />
                          <span className="sr-only">Sanani tanlang</span>
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-auto overflow-hidden p-0"
                        align="end"
                        alignOffset={-8}
                        sideOffset={10}
                        onFocusOutside={(e) => e.preventDefault()}
                      >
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
                className="text-sm font-medium text-gray-700 block mb-2"
              >
                Parol (ixtiyoriy)
              </Label>
              <Input
                id="password"
                type="text"
                autoComplete="off"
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

            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-2">
                Fanlar
              </Label>
              {selectedSubjects?.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {selectedSubjects.map((subject) => (
                    <div
                      key={subject.id}
                      className="relative group inline-flex items-center gap-2 bg-white px-3 py-1.5 shadow-sm rounded-md border"
                    >
                      <div
                        className="w-3 h-3 rounded"
                        style={{ backgroundColor: subject.color }}
                      />
                      <span className="text-sm font-medium">
                        {subject.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSubject(subject.id)}
                        className="ml-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <AttachSubjectModal
                selectedSubjects={selectedSubjects}
                setSelectedSubjects={setSelectedSubjects}
              />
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
                    className="flex justify-around gap-4 bg-[#F9FAFB] w-[193px] py-2 px-5 rounded-lg"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="MALE" id="update-schl-male" />
                      <Label
                        htmlFor="update-schl-male"
                        className="font-normal cursor-pointer"
                      >
                        Erkak
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="FEMALE" id="update-schl-female" />
                      <Label
                        htmlFor="update-schl-female"
                        className="font-normal cursor-pointer"
                      >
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
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-600">{errorMessage}</p>
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <Button
              type="button"
              onClick={handleClose}
              variant="outline"
              className="px-4 py-2.5 text-sm font-semibold text-gray-700 border-gray-300 hover:bg-gray-50"
            >
              Bekor qilish
            </Button>
            <Button
              type="submit"
              disabled={isUpdating}
              className="px-4 py-2.5 text-sm font-semibold bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isUpdating ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
