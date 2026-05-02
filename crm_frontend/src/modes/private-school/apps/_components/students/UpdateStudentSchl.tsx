import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Mail, Upload, AlertCircle, Eye, EyeOff } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  useGetSchoolStudentByIdQuery,
  useUpdateSchoolStudentMutation,
} from "@/features/student/studentApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { toast } from "sonner";
import Peoples from "@/components/svg/Peoples";
import StudentLocation from "@/components/svg/StudentLocation";
import Passport from "@/components/svg/Passport";
import Telegram from "@/components/svg/Telegram";
import Instagram from "@/components/svg/Instagram";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import PhoneInput, { cleanPhoneNumber } from "@/components/customUI/PhoneInput";
import { useGetClassesByBranchQuery } from "@/features/classes/classApi";

interface StudentUpdateProps {
  studentId: number;
  open: boolean;
  setOpen: (open: boolean) => void;
}

interface VasiyInfo {
  name: string;
  type: string;
  phone: string;
  passport: string;
}

const studentUpdateSchema = z.object({
  phone: z
    .string()
    .min(13, "To'liq telefon raqam kiriting")
    .regex(
      /^\+998\s\d{2}\s\d{3}\s\d{2}\s\d{2}$/,
      "Telefon raqam formati: +998 ## ### ## ## bo'lishi kerak"
    ),
  email: z
    .string()
    .trim()
    .email("Email formati noto'g'ri")
    .or(z.literal(""))
    .optional(),
  fullName: z.string().min(3, "Kamida 3 ta belgi kiriting"),
  gender: z.enum(["male", "female"], "Jinsni tanlang"),
  birthday: z.string().min(1, "Tug'ilgan sanani kiriting"),
  password: z.string().optional(),
  location: z.string().optional(),
  Passport: z.string().optional(),
  Telegram: z.string().optional(),
  instagram: z.string().optional(),
  classId: z.string().min(1, "Sinfni tanlang"),
});

type StudentUpdateFormData = z.infer<typeof studentUpdateSchema>;

export default function StudentUpdateSchl({ studentId, open, setOpen }: StudentUpdateProps) {
  const {
    data: student,
    isLoading: isLoadingStudent,
    isError,
  } = useGetSchoolStudentByIdQuery(Number(studentId), { skip: !open });

  const [updateSchoolStudent, { isLoading: isUpdating }] = useUpdateSchoolStudentMutation();

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [activeSocials, setActiveSocials] = useState<string[]>([]);
  const [vasiyList, setVasiyList] = useState<VasiyInfo[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const branchId = useSelector((state: RootState) => state.branch.branchId);

  const { data: classesResponse, isLoading: isLoadingClasses } =
    useGetClassesByBranchQuery(branchId, { skip: !open || !branchId });

  const classes = Array.isArray(classesResponse?.data)
    ? classesResponse.data
    : Array.isArray(classesResponse)
      ? classesResponse
      : [];

  const formatPhoneForDisplay = (phone: string): string => {
    // API dan kelgan telefon: "998998975554"
    const digits = phone.replace(/\D/g, "");
    if (digits.length >= 12) {
      const local = digits.slice(3); // 998975554
      return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`;
    }
    return phone;
  };

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<StudentUpdateFormData>({
    resolver: zodResolver(studentUpdateSchema),
    defaultValues: {
      phone: "",
      email: "",
      password: "",
      fullName: "",
      gender: undefined,
      birthday: "",
      location: "",
      Passport: "",
      Telegram: "",
      instagram: "",
      classId: "",
    },
  });

  // Ma'lumotlarni yuklash (class haricha)
  useEffect(() => {
    if (student && open) {
      // Telefon formatlash
      const formattedPhone = student.phone
        ? formatPhoneForDisplay(student.phone)
        : "";

      setValue("phone", formattedPhone);
      setValue("email", student.email || "");
      setValue("fullName", student.fullname || "");

      // Jinsni kichik harfga o'zgartirish (API dan MALE keladi, bizga male kerak)
      setValue("gender", student.gender?.toLowerCase() as "male" | "female");
      setValue("birthday", student.birthday?.split("T")[0] || "");

      // OtherDetails dan ma'lumotlarni olish
      if (student.otherDetails) {
        setValue("location", student.otherDetails.location || "");
        setValue("Passport", student.otherDetails.Passport || "");
        setValue("Telegram", student.otherDetails.Telegram || "");
        setValue("instagram", student.otherDetails.instagram || "");

        // Active socialsni sozlash
        const socials: string[] = [];
        if (student.otherDetails.location) socials.push("location");
        if (student.otherDetails.Passport) socials.push("Passport");
        if (student.otherDetails.Telegram) socials.push("Telegram");
        if (student.otherDetails.instagram) socials.push("instagram");
        if (student.otherDetails.Vasiy) {
          socials.push("Vasiy");
          setVasiyList(student.otherDetails.Vasiy);
        }
        setActiveSocials(socials);
      }

      // Rasmni yuklash
      if (student.photo) {
        setImagePreview(`${BASE_URL_FILE}${student.photo}`);
      } else {
        setImagePreview("");
      }
    }
  }, [student, open, setValue]);

  // ClassId ni alohida o'rnatish — student va classes ikkisi ham tayyor bo'lganda
  // Bu race condition ni hal qiladi (classes kech yuklanishi mumkin)
  useEffect(() => {
    // Agar getSchoolStudentById { data: {...} } shaklida qaytarsa, ichidan olamiz.
    const studentData = student?.data || student;

    if (!studentData || !open || isLoadingClasses || classes.length === 0) return;

    // Agar classId to'g'ridan-to'g'ri raqam sifatida kelsa
    if (studentData.classId) {
      setValue("classId", studentData.classId.toString());
      return;
    }

    // Agar class obyekti orqali kelsa (masalan student.class.id)
    if (studentData.class && typeof studentData.class === "object" && studentData.class.id) {
      setValue("classId", studentData.class.id.toString());
      return;
    }

    // Agar class string sifatida kelsa (masalan "7M")
    if (studentData.class && typeof studentData.class === "string") {
      const matchingClass = classes.find(
        (c) => c.className === studentData.class || c.classId.toString() === studentData.class
      );
      if (matchingClass) {
        setValue("classId", matchingClass.classId.toString());
        return;
      }
    }

    // Agar className sifatida kelsa
    if (studentData.className && typeof studentData.className === "string") {
      const matchingClass = classes.find(
        (c) => c.className === studentData.className
      );
      if (matchingClass) {
        setValue("classId", matchingClass.classId.toString());
        return;
      }
    }

    // Eng oxirgi fallback (agar topilmasa ham, mavjudlarini tekshirib qo'yamiz)
    if (studentData.groupId) {
      setValue("classId", studentData.groupId.toString());
      return;
    }

    // groups qatoridan qidirish (ko'pincha shunday keladi)
    if (studentData.groups && Array.isArray(studentData.groups) && studentData.groups.length > 0) {
      // Birinchi guruhni class sifatida olamiz
      const firstGroup = studentData.groups[0];
      if (firstGroup && firstGroup.id) {
        setValue("classId", firstGroup.id.toString());
        return;
      }
    }
  }, [student, open, classes, isLoadingClasses, setValue]);



  const handleClose = (): void => {
    setOpen(false);
    reset();
    setImageFile(null);
    setImagePreview("");
    setActiveSocials([]);
    setVasiyList([]);
    setErrorMessage(null);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleSocialInput = (key: string) => {
    if (key === "Vasiy") {
      setVasiyList((prev) => [
        ...prev,
        { name: "", type: "", phone: "", passport: "" },
      ]);
      if (!activeSocials.includes("Vasiy")) {
        setActiveSocials((prev) => [...prev, "Vasiy"]);
      }
    } else {
      setActiveSocials((prev) =>
        prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
      );
    }
  };

  const handleVasiyChange = (
    index: number,
    field: keyof VasiyInfo,
    value: string
  ) => {
    setVasiyList((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeVasiy = (index: number) => {
    setVasiyList((prev) => prev.filter((_, i) => i !== index));
    if (vasiyList.length === 1) {
      setActiveSocials((prev) => prev.filter((k) => k !== "Vasiy"));
    }
  };

  const onSubmit = async (data: StudentUpdateFormData): Promise<void> => {
    try {
      setErrorMessage(null);
      const formData = new FormData();

      // Telefon raqamni tozalash
      const cleanPhone = cleanPhoneNumber(data.phone);
      formData.append("phone", cleanPhone);

      // To'liq ism
      formData.append("fullname", data.fullName);

      // Jins - UPPER CASE
      formData.append("gender", data.gender.toUpperCase());

      // Tug'ilgan sana
      formData.append("birthday", data.birthday);

      // password
      if (data.password) {
        formData.append("password", data.password);
      }

      // Branch ID
      formData.append("branchId", branchId.toString());

      // ClassId - raqam sifatida yuboriladi
      formData.append("classId", data.classId);

      // Email - agar mavjud bo'lsa
      if (data.email) {
        formData.append("email", data.email);
      }

      // Rasm - agar yangi rasm tanlangan bo'lsa
      if (imageFile) {
        formData.append("photo", imageFile);
      } else if (student?.photo) {
        formData.append("photo", student.photo);
      }

      // otherData obyektini to'playmiz
      const otherData: Record<string, any> = {};

      if (data.location) otherData.location = data.location;
      if (data.Passport) otherData.Passport = data.Passport;
      if (data.Telegram) otherData.Telegram = data.Telegram;
      if (data.instagram) otherData.instagram = data.instagram;

      if (vasiyList.length > 0) {
        otherData.Vasiy = vasiyList;
      }

      // otherData ni FormData ga JSON qilib qo'shamiz
      formData.append("otherData", JSON.stringify(otherData));

      // Student ID to'g'ri olinishi (API dan "id" sifatida keladi)
      const studentIdToUpdate = student?.id || studentId;

      await updateSchoolStudent({
        id: Number(studentIdToUpdate),
        body: formData as any,
      }).unwrap();

      toast.success("Talaba ma'lumotlari muvaffaqiyatli yangilandi");
      handleClose();
    } catch (error: any) {
      console.error("Xato:", error);
      const message =
        error?.data?.message || error?.message || "Xatolik yuz berdi";
      toast.error(message);
      setErrorMessage(message);
    }
  };

  const socialButtons = [
    {
      key: "location",
      icon: <StudentLocation />,
      label: "Location",
      placeholder: "Manzil",
    },
    {
      key: "Vasiy",
      icon: <Peoples />,
      label: "Vasiy",
      placeholder: "Vasiy ma'lumotlari",
    },
    {
      key: "Passport",
      icon: <Passport />,
      label: "Passport",
      placeholder: "Passport seriya va raqami",
    },
    {
      key: "Telegram",
      icon: <Telegram />,
      label: "Telegram",
      placeholder: "@username",
    },
    {
      key: "instagram",
      icon: <Instagram />,
      label: "Instagram",
      placeholder: "@username",
    },
  ];

  // Hozirgi tanlangan classni ko'rsatish uchun
  const selectedClassId = watch("classId");
  const selectedClass = classes.find(
    (c) => (c.id || c.classId)?.toString() === selectedClassId
  );

  if (isLoadingStudent) {
    return (
      <div className="fixed top-0 right-0 h-screen w-[400px] bg-white shadow-2xl z-50 flex items-center justify-center">
        <p className="text-gray-500">Yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <>
      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[360px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${open ? "right-0" : "-right-[368px]"
          }`}
      >
        <form
          autoComplete="new-password"
          onSubmit={handleSubmit(onSubmit)}
          className="flex h-full flex-col"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Talabani tahrirlash
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Bu yerda siz talaba ma'lumotlarini tahrirlashingiz mumkin.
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

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Telefon - PhoneInput komponenti */}
            <PhoneInput
              control={control}
              name="phone"
              label="Telefon raqam"
              required
              error={errors.phone}
            />

            {/* Email */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Mail
              </label>
              <div className="relative">
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="email"
                      placeholder="Elektron pochtani kiriting"
                      className="pl-10"
                    />
                  )}
                />
                <Mail
                  size={16}
                  className="absolute left-3.5 top-[18px] -translate-y-1/2 text-gray-500"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Full Name */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Talaba FIO
              </label>
              <Controller
                name="fullName"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    type="text"
                    placeholder="Ma'lumotni kiriting"
                  />
                )}
              />
              {errors.fullName && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            {/* Birthday */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Tug'ilgan sana
              </label>
              <Controller
                name="birthday"
                control={control}
                render={({ field }) => <Input {...field} type="date" />}
              />
              {errors.birthday && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.birthday.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Parol (Yangilash uchun)
              </label>
              {/* Brauzer autofillni oldini olish uchun yashirin maydonlar */}
              <input type="text" style={{ display: "none" }} />
              <input type="password" style={{ display: "none" }} />
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      {...field}
                      placeholder="Yangi parol kiriting (ixtiyoriy)"
                      className={`pr-10 ${errors.password ? "border-red-500" : ""}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                    >
                      {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                  </div>
                )}
              />
              <p className="text-xs text-gray-500 mt-1">
                Faqat parolni yangilash uchun kiriting. Boʻsh qoldirilsa, parol
                oʻzgarmaydi.
              </p>
              {errors.password && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Classes select */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-3">
                Sinflar
              </Label>

              <Controller
                name="classId"
                control={control}
                render={({ field }) => (
                  <div className="space-y-1">
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="w-full">
                        <span className="text-sm">
                          {selectedClass ? (selectedClass.className || selectedClass.name || `Sinf ${(selectedClass.id || selectedClass.classId)}`) : <span className="text-gray-400">Sinfni tanlang</span>}
                        </span>
                      </SelectTrigger>

                      <SelectContent>
                        {classes?.length > 0 &&
                          classes.map((item) => {
                            const idStr = (item.id || item.classId)?.toString();
                            if (!idStr) return null;
                            return (
                              <SelectItem
                                key={idStr}
                                value={idStr}
                              >
                                <div className="flex flex-col">
                                  <span>{item.className || item.name || `Sinf ${idStr}`}</span>
                                  {item.description && (
                                    <span className="text-xs text-gray-400">{item.description}</span>
                                  )}
                                </div>
                              </SelectItem>
                            );
                          })}
                      </SelectContent>
                    </Select>
                    {selectedClass?.description && (
                      <p className="text-xs text-gray-500 mt-1.5 px-1 italic">
                        {selectedClass.description}
                      </p>
                    )}
                  </div>
                )}
              />

              {errors.classId && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.classId.message}
                </p>
              )}
            </div>

            {/* Gender */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-3">
                Jinsi
              </Label>
              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className="flex items-center gap-6 bg-[#F9FAFB] rounded-[10px] py-[16px] px-[24px] w-[200px]"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="male" id="male-update" />
                      <Label htmlFor="male-update" className="cursor-pointer">
                        Erkak
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="female" id="female-update" />
                      <Label htmlFor="female-update" className="cursor-pointer">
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

            {/* Image Upload */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Surati
              </label>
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
                        setImageFile(null);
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
                          accept="image/jpeg,image/png,image/jpg"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                      <span className="text-gray-600"> or drag and drop</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      JPG or PNG (max. 800x800px)
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Social Links */}
            <div>
              {activeSocials.length > 0 && (
                <div className="space-y-3">
                  {activeSocials.map((socialKey) => {
                    if (socialKey === "Vasiy") {
                      return (
                        <div key="Vasiy" className="space-y-3">
                          {vasiyList.map((vasiy, index) => (
                            <div
                              key={index}
                              className="space-y-2 p-3 border rounded-lg mb-[20px] relative"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <Select
                                  value={vasiy.type}
                                  onValueChange={(val) =>
                                    handleVasiyChange(index, "type", val)
                                  }
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Vasiy" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="ota">Ota</SelectItem>
                                    <SelectItem value="ona">Ona</SelectItem>
                                    <SelectItem value="aka">Aka</SelectItem>
                                    <SelectItem value="opa">Opa</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="text-red-500"
                                  onClick={() => removeVasiy(index)}
                                >
                                  ×
                                </Button>
                              </div>
                              <Input
                                placeholder="Ism"
                                value={vasiy.name}
                                onChange={(e) =>
                                  handleVasiyChange(
                                    index,
                                    "name",
                                    e.target.value
                                  )
                                }
                              />
                              <Input
                                placeholder="Phone number"
                                value={vasiy.phone}
                                onChange={(e) =>
                                  handleVasiyChange(
                                    index,
                                    "phone",
                                    e.target.value
                                  )
                                }
                              />
                              <Input
                                placeholder="Passport"
                                value={vasiy.passport}
                                onChange={(e) =>
                                  handleVasiyChange(
                                    index,
                                    "passport",
                                    e.target.value
                                  )
                                }
                              />
                            </div>
                          ))}
                        </div>
                      );
                    } else {
                      const social = socialButtons.find(
                        (s) => s.key === socialKey
                      );
                      if (!social) return null;

                      return (
                        <div
                          key={socialKey}
                          className="animate-in slide-in-from-top-2 duration-200 mb-[20px]"
                        >
                          <p className="text-xs text-gray-500 mb-1">
                            {social.label}
                          </p>
                          <Controller
                            name={socialKey as keyof StudentUpdateFormData}
                            control={control}
                            render={({ field }) => (
                              <Input
                                {...field}
                                type="text"
                                placeholder={social.placeholder}
                                className="pr-8"
                              />
                            )}
                          />
                        </div>
                      );
                    }
                  })}
                </div>
              )}

              <div className="flex items-center justify-around gap-2 flex-wrap mb-3">
                {socialButtons.map((social) => (
                  <button
                    key={social.key}
                    type="button"
                    onClick={() => toggleSocialInput(social.key)}
                    className={`w-[40px] h-[40px] rounded-[10px] bg-white border ${activeSocials.includes(social.key)
                      ? "border-purple-500"
                      : "border-gray-300"
                      } hover:border-gray-400 flex items-center justify-center transition-colors`}
                  >
                    <span className="text-xl">{social.icon}</span>
                  </button>
                ))}
              </div>

              {errorMessage && (
                <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start gap-2 mt-2">
                  <AlertCircle size={16} className="mt-[2px]" />
                  <span>{errorMessage}</span>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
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